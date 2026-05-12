(function attachApp(root) {
  const STORAGE_KEY = "healthy-recipe-app-state-v1";
  const weekdays = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const slots = [["breakfast", "早餐"], ["lunch", "午餐"], ["dinner", "晚餐"]];

  function createInitialState(todayIso) {
    return {
      plannerVersion: 1,
      weekStart: getMondayIso(todayIso ? parseIsoDate(todayIso) : new Date()),
      mainDay: "周日",
      topUpDay: "周三",
      servings: 2,
      targetMe: 9400,
      targetPartner: 6700,
      riceEnergy: 650,
      customRecipes: [],
      plan: null,
      currentView: "home",
      activeTrip: "main",
      recipeFilter: "all",
      recipeSearch: "",
      checks: {},
      syncCode: "",
    };
  }

  function normalizeRecipe(input) {
    if (!input || typeof input !== "object") throw new Error("菜谱必须是对象。");
    const name = clean(input.name);
    if (!name) throw new Error("菜谱缺少菜名。");
    const types = unique(toList(input.types).filter((type) => ["breakfast", "main"].includes(type)));
    const recipe = {
      name,
      types: types.length ? types : ["main"],
      energyKj: num(input.energyKj ?? input.energy ?? input.calories, 0),
      protein: num(input.protein, 0),
      tags: toList(input.tags),
      ingredients: normalizeIngredients(input.ingredients),
      steps: toList(input.steps),
      source: "custom",
    };
    recipe.id = clean(input.id) || `r-${hash(`${recipe.name}|${recipe.types.join(",")}|${recipe.energyKj}|${recipe.tags.join(",")}`)}`;
    return recipe;
  }

  function importRecipesFromJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    return (Array.isArray(parsed) ? parsed : [parsed]).map(normalizeRecipe);
  }

  function generateWeekPlan(recipes, weekStart, options = {}) {
    const usable = Array.isArray(recipes) ? recipes : [];
    if (!usable.length) return null;
    const mains = usable.filter((recipe) => recipe.types.includes("main"));
    const breakfasts = usable.filter((recipe) => recipe.types.includes("breakfast"));
    const mainPool = mains.length ? mains : usable;
    const breakfastPool = breakfasts.length ? breakfasts : mainPool;
    const seed = getWeekSeed(weekStart) + num(options.offset, 0);
    const dinners = weekdays.map((_, index) => mainPool[(seed + index) % mainPool.length].id);
    return weekdays.map((day, index) => ({
      day,
      breakfast: breakfastPool[(seed + index) % breakfastPool.length].id,
      lunch: index === 0 ? dinners[6] : dinners[index - 1],
      dinner: dinners[index],
    }));
  }

  function buildShoppingGroups(plan, recipes, servings = 2, topUpDay = "周三") {
    const groups = { main: [], topUp: [] };
    if (!Array.isArray(plan) || !Array.isArray(recipes)) return groups;
    const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
    const buckets = { main: new Map(), topUp: new Map() };
    const topUpIndex = Math.max(1, weekdays.indexOf(topUpDay));
    plan.forEach((dayPlan, dayIndex) => {
      const trip = dayIndex > topUpIndex ? "topUp" : "main";
      addIngredients(buckets[trip], byId.get(dayPlan.breakfast), servings);
      addIngredients(buckets[trip], byId.get(dayPlan.dinner), servings * 2);
      if (dayIndex === 0) addIngredients(buckets[trip], byId.get(dayPlan.lunch), servings);
    });
    groups.main = sortItems([...buckets.main.values()]);
    groups.topUp = sortItems([...buckets.topUp.values()]);
    return groups;
  }

  function encodeSyncState(state) {
    return toBase64(JSON.stringify({
      plannerVersion: state.plannerVersion,
      weekStart: state.weekStart,
      mainDay: state.mainDay,
      topUpDay: state.topUpDay,
      servings: 2,
      targetMe: state.targetMe,
      targetPartner: state.targetPartner,
      riceEnergy: state.riceEnergy,
      customRecipes: state.customRecipes,
      plan: state.plan,
      checks: state.checks,
      savedAt: new Date().toISOString(),
    }));
  }

  function decodeSyncState(code) {
    if (!clean(code)) throw new Error("同步码为空。");
    return normalizeState({ ...createInitialState(), ...JSON.parse(fromBase64(code.replace(/\s/g, ""))) });
  }

  function normalizeIngredients(value) {
    const rows = Array.isArray(value) ? value : typeof value === "string" ? value.split(/\n+/) : [];
    return rows.map((item) => {
      if (typeof item === "string") {
        const [name, amount, unit, store] = item.split("|").map(clean);
        const shop = store || "超市";
        return { name, amount: num(amount, 0), unit: unit || "份", store: shop, pantry: isPantry(shop) };
      }
      const shop = clean(item?.store) || "超市";
      return {
        name: clean(item?.name),
        amount: num(item?.amount, 0),
        unit: clean(item?.unit) || "份",
        store: shop,
        pantry: Boolean(item?.pantry) || isPantry(shop),
      };
    }).filter((item) => item.name);
  }

  function addIngredients(bucket, recipe, multiplier) {
    if (!recipe) return;
    recipe.ingredients.forEach((ingredient) => {
      if (ingredient.pantry) return;
      const key = `${ingredient.store}|${ingredient.name}|${ingredient.unit}`;
      const existing = bucket.get(key) || { id: hash(key), name: ingredient.name, store: ingredient.store, unit: ingredient.unit, amount: 0 };
      existing.amount += ingredient.amount * multiplier;
      bucket.set(key, existing);
    });
  }

  function normalizeState(saved) {
    const defaults = createInitialState();
    const recipes = Array.isArray(saved.customRecipes) ? saved.customRecipes.map(normalizeRecipe) : [];
    const state = {
      ...defaults,
      ...saved,
      servings: 2,
      customRecipes: recipes,
      currentView: ["home", "shopping", "recipes", "settings"].includes(saved.currentView) ? saved.currentView : "home",
      activeTrip: saved.activeTrip === "topUp" ? "topUp" : "main",
      recipeFilter: ["all", "breakfast", "main"].includes(saved.recipeFilter) ? saved.recipeFilter : "all",
      recipeSearch: clean(saved.recipeSearch),
      checks: saved.checks && typeof saved.checks === "object" ? saved.checks : {},
      targetMe: num(saved.targetMe, defaults.targetMe),
      targetPartner: num(saved.targetPartner, defaults.targetPartner),
      riceEnergy: num(saved.riceEnergy, defaults.riceEnergy),
      syncCode: clean(saved.syncCode),
    };
    state.plan = isPlanUsable(saved.plan, recipes) ? saved.plan : null;
    return state;
  }

  function isPlanUsable(plan, recipes) {
    if (!Array.isArray(plan) || plan.length !== 7) return false;
    const ids = new Set(recipes.map((recipe) => recipe.id));
    return plan.every((day) => ids.has(day.breakfast) && ids.has(day.lunch) && ids.has(day.dinner));
  }

  function initApp() {
    if (typeof document === "undefined") return;
    const el = getElements();
    if (!el.appShell) return;
    let state = loadState();
    const recipes = () => state.customRecipes;
    const recipeById = (id) => recipes().find((recipe) => recipe.id === id);
    const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    const saveAndRender = () => { save(); render(); };

    el.mainDay.innerHTML = weekdays.map((day) => `<option value="${day}">${day}</option>`).join("");
    el.topUpDay.innerHTML = el.mainDay.innerHTML;

    function render() {
      state = normalizeState(state);
      el.appShell.dataset.view = state.currentView;
      el.weekStart.value = state.weekStart;
      el.mainDay.value = state.mainDay;
      el.topUpDay.value = state.topUpDay;
      el.targetMe.value = state.targetMe;
      el.targetPartner.value = state.targetPartner;
      el.riceEnergy.value = state.riceEnergy;
      el.recipeSearch.value = state.recipeSearch;
      el.syncCode.value = state.syncCode;
      el.navButtons.forEach((button) => button.classList.toggle("is-active", button.dataset.view === state.currentView));
      renderToday();
      renderMetrics();
      renderPlan();
      renderTripTabs();
      renderShopping();
      renderFilters();
      renderRecipes();
      el.syncStatus.textContent = state.syncCode ? "已有同步码，可复制保存或发给另一台设备导入。" : "未创建同步码。";
    }

    function renderToday() {
      if (!isPlanUsable(state.plan, recipes())) {
        el.todaySummary.textContent = "菜谱库为空，先添加或导入菜谱。";
        el.todayPanel.innerHTML = emptyBlock("还没有今日食谱", "添加健康菜谱后，可以一键生成本周早餐、午餐和晚餐。");
        return;
      }
      const index = todayIndex(parseIsoDate(state.weekStart));
      const plan = state.plan[index];
      const total = slots.reduce((sum, [slot]) => sum + num(recipeById(plan[slot])?.energyKj, 0), 0) + state.riceEnergy * 2;
      el.todaySummary.textContent = `${weekdays[index]} ${monthDay(addDays(parseIsoDate(state.weekStart), index))} · 约 ${Math.round(total)} kJ/人`;
      el.todayPanel.innerHTML = slots.map(([slot, label]) => mealCard(slotLabel(slot, label, index), recipeById(plan[slot]), index, slot)).join("");
    }

    function renderMetrics() {
      const shopping = buildShoppingGroups(state.plan, recipes(), 2, state.topUpDay);
      const items = [...shopping.main, ...shopping.topUp];
      const checked = items.filter((item) => state.checks[itemKey(item)]).length;
      const avg = isPlanUsable(state.plan, recipes()) ? Math.round(state.plan.reduce((sum, day) => {
        return sum + slots.reduce((total, [slot]) => total + num(recipeById(day[slot])?.energyKj, 0), 0) + state.riceEnergy * 2;
      }, 0) / 7) : 0;
      el.recipeMetric.textContent = `${recipes().length} 道`;
      el.customMetric.textContent = recipes().length ? "全部为你手动添加或导入的菜谱" : "当前为空";
      el.calorieMetric.textContent = `${avg} kJ`;
      el.calorieSummary.textContent = "每人每天粗估，含午/晚餐主食";
      el.tripSummary.textContent = `${state.mainDay}大采购，${state.topUpDay}补货`;
      el.checkedMetric.textContent = `${items.length ? Math.round((checked / items.length) * 100) : 0}%`;
      el.checkedSummary.textContent = items.length ? `${checked}/${items.length} 项已勾选` : "还没有购物项";
    }

    function renderPlan() {
      if (!isPlanUsable(state.plan, recipes())) {
        el.planGrid.innerHTML = emptyBlock("还没有周计划", "菜谱库为空时不会自动排餐，避免生成无效计划。");
        return;
      }
      el.planGrid.innerHTML = state.plan.map((day, index) => `
        <article class="plan-card">
          <header><span>${day.day}</span><strong>${monthDay(addDays(parseIsoDate(state.weekStart), index))}</strong></header>
          ${slots.map(([slot, label]) => `<div class="plan-row"><span>${label}</span><button type="button" data-swap-day="${index}" data-swap-slot="${slot}">${esc(recipeById(day[slot])?.name || "未安排")}</button></div>`).join("")}
        </article>`).join("");
    }

    function renderTripTabs() {
      el.tripTabs.innerHTML = [["main", `${state.mainDay}大采购`], ["topUp", `${state.topUpDay}补货`]]
        .map(([trip, label]) => `<button class="chip ${state.activeTrip === trip ? "is-active" : ""}" type="button" data-trip="${trip}">${label}</button>`).join("");
    }

    function renderShopping() {
      const items = buildShoppingGroups(state.plan, recipes(), 2, state.topUpDay)[state.activeTrip] || [];
      if (!items.length) {
        el.shoppingLists.innerHTML = emptyBlock("购物清单为空", "生成周计划后，这里会按大采购和补货自动拆分。");
        return;
      }
      const stores = groupBy(items, (item) => item.store);
      el.shoppingLists.innerHTML = [...stores.entries()].map(([store, storeItems]) => `
        <article class="store-card"><header><span>${esc(store)}</span><strong>${storeItems.length} 项</strong></header>
          <div class="shopping-items">${storeItems.map((item) => {
            const key = itemKey(item);
            return `<label class="shopping-item"><input type="checkbox" data-check="${esc(key)}" ${state.checks[key] ? "checked" : ""} /><span>${esc(item.name)}</span><strong>${amount(item.amount)} ${esc(item.unit)}</strong></label>`;
          }).join("")}</div>
        </article>`).join("");
    }

    function renderFilters() {
      el.recipeFilters.innerHTML = [["all", "全部"], ["breakfast", "早餐"], ["main", "中/晚餐"]]
        .map(([filter, label]) => `<button class="chip ${state.recipeFilter === filter ? "is-active" : ""}" type="button" data-filter="${filter}">${label}</button>`).join("");
    }

    function renderRecipes() {
      const list = filteredRecipes();
      if (!recipes().length) {
        el.recipeGrid.innerHTML = emptyBlock("菜谱库为空", "这个版本没有预置菜谱。你可以手动添加，或粘贴 AI 生成的 JSON 导入。");
        return;
      }
      if (!list.length) {
        el.recipeGrid.innerHTML = emptyBlock("没有匹配结果", "换一个关键词或筛选条件。");
        return;
      }
      el.recipeGrid.innerHTML = list.map((recipe) => `
        <article class="recipe-card">
          <header><div><span class="tag-line">${recipe.types.map(typeLabel).join(" / ")}</span><h4>${esc(recipe.name)}</h4></div><button class="icon-btn danger" type="button" data-delete-recipe="${esc(recipe.id)}">删除</button></header>
          <p>${Math.round(recipe.energyKj)} kJ/人 · 蛋白质 ${Math.round(recipe.protein)} g</p>
          <div class="tags">${recipe.tags.map((tag) => `<span>${esc(tag)}</span>`).join("") || "<span>未标标签</span>"}</div>
          <div class="recipe-detail"><strong>食材</strong><p>${esc(recipe.ingredients.map((item) => item.name).join("、") || "未填写")}</p></div>
          <div class="recipe-detail"><strong>做法</strong><ol>${recipe.steps.map((step) => `<li>${esc(step)}</li>`).join("") || "<li>未填写</li>"}</ol></div>
        </article>`).join("");
    }

    function filteredRecipes() {
      const query = state.recipeSearch.toLowerCase();
      return recipes().filter((recipe) => {
        const matchesType = state.recipeFilter === "all" || recipe.types.includes(state.recipeFilter);
        const text = `${recipe.name} ${recipe.tags.join(" ")} ${recipe.ingredients.map((item) => item.name).join(" ")}`.toLowerCase();
        return matchesType && (!query || text.includes(query));
      });
    }

    function addRecipe(event) {
      event.preventDefault();
      try {
        const recipe = normalizeRecipe({
          name: el.recipeName.value,
          types: [el.typeBreakfast.checked ? "breakfast" : "", el.typeMain.checked ? "main" : ""],
          energyKj: el.recipeEnergy.value,
          protein: el.recipeProtein.value,
          tags: el.recipeTags.value,
          ingredients: el.recipeIngredients.value,
          steps: el.recipeSteps.value,
        });
        state.customRecipes = upsert(state.customRecipes, [recipe]);
        state.plan = state.plan || generateWeekPlan(recipes(), state.weekStart);
        el.recipeForm.reset();
        el.typeMain.checked = true;
        state.currentView = "recipes";
        toast("已加入菜谱库。");
        saveAndRender();
      } catch (error) { toast(error.message); }
    }

    function importRecipes() {
      try {
        const imported = importRecipesFromJson(el.aiImport.value);
        state.customRecipes = upsert(state.customRecipes, imported);
        state.plan = generateWeekPlan(recipes(), state.weekStart);
        state.currentView = "recipes";
        toast(`已导入 ${imported.length} 道菜。`);
        saveAndRender();
      } catch (error) { toast(`导入失败：${error.message}`); }
    }

    function exportRecipes() {
      const text = JSON.stringify(state.customRecipes, null, 2);
      el.aiImport.value = text;
      copy(text);
      toast("已把当前菜谱 JSON 放入导入框，并尝试复制到剪贴板。");
    }

    function copyPrompt() {
      const prompt = "请生成健康菜谱 JSON 数组。每道菜使用字段：name, types, energyKj, protein, tags, ingredients, steps。types 只能包含 breakfast 或 main。ingredients 每项包含 name, amount, unit, store, pantry。不要输出 Markdown，只输出 JSON。";
      el.aiImport.value = prompt;
      copy(prompt);
      toast("AI 提示词已放入文本框，并尝试复制到剪贴板。");
    }

    function createSyncCode() {
      state.syncCode = encodeSyncState(state);
      saveAndRender();
      el.syncCode.select();
      copy(state.syncCode);
      toast("同步码已生成，并尝试复制到剪贴板。");
    }

    function loadSyncCode() {
      try {
        state = decodeSyncState(el.syncCode.value);
        state.syncCode = el.syncCode.value.trim();
        toast("已导入同步码。");
        saveAndRender();
      } catch (error) { toast(`同步码无效：${error.message}`); }
    }

    function newPlan() {
      if (!recipes().length) {
        state.currentView = "recipes";
        toast("菜谱库为空，先添加或导入菜谱。");
        saveAndRender();
        return;
      }
      state.plan = generateWeekPlan(recipes(), state.weekStart, { offset: Date.now() % 1000 });
      state.checks = {};
      toast("已生成一周计划。");
      saveAndRender();
    }

    function swapRecipe(dayIndex, slot) {
      const pool = recipes().filter((recipe) => slot === "breakfast" ? recipe.types.includes("breakfast") : recipe.types.includes("main"));
      const usable = pool.length ? pool : recipes();
      if (!usable.length || !state.plan?.[dayIndex]) return;
      const current = state.plan[dayIndex][slot];
      const currentIndex = usable.findIndex((recipe) => recipe.id === current);
      state.plan[dayIndex][slot] = usable[(currentIndex + 1 + usable.length) % usable.length].id;
      state.checks = {};
      saveAndRender();
    }

    function deleteRecipe(id) {
      state.customRecipes = recipes().filter((recipe) => recipe.id !== id);
      if (!isPlanUsable(state.plan, recipes())) state.plan = null;
      state.checks = {};
      toast("已删除菜谱。");
      saveAndRender();
    }

    el.weekStart.addEventListener("change", () => { state.weekStart = el.weekStart.value || getMondayIso(new Date()); state.plan = recipes().length ? generateWeekPlan(recipes(), state.weekStart) : null; state.checks = {}; saveAndRender(); });
    el.mainDay.addEventListener("change", () => { state.mainDay = el.mainDay.value; saveAndRender(); });
    el.topUpDay.addEventListener("change", () => { state.topUpDay = el.topUpDay.value; state.checks = {}; saveAndRender(); });
    el.targetMe.addEventListener("change", () => { state.targetMe = num(el.targetMe.value, state.targetMe); saveAndRender(); });
    el.targetPartner.addEventListener("change", () => { state.targetPartner = num(el.targetPartner.value, state.targetPartner); saveAndRender(); });
    el.riceEnergy.addEventListener("change", () => { state.riceEnergy = num(el.riceEnergy.value, state.riceEnergy); saveAndRender(); });
    el.recipeSearch.addEventListener("input", () => { state.recipeSearch = el.recipeSearch.value; saveAndRender(); });
    el.recipeForm.addEventListener("submit", addRecipe);
    el.importRecipes.addEventListener("click", importRecipes);
    el.exportRecipes.addEventListener("click", exportRecipes);
    el.copyAiPrompt.addEventListener("click", copyPrompt);
    el.generatePlan.addEventListener("click", newPlan);
    el.createSyncCode.addEventListener("click", createSyncCode);
    el.saveSyncCode.addEventListener("click", createSyncCode);
    el.connectSyncCode.addEventListener("click", loadSyncCode);
    el.loadSyncCode.addEventListener("click", loadSyncCode);

    document.addEventListener("click", (event) => {
      const nav = event.target.closest(".app-nav-btn[data-view]");
      const trip = event.target.closest("[data-trip]");
      const filter = event.target.closest("[data-filter]");
      const swap = event.target.closest("[data-swap-day]");
      const deleted = event.target.closest("[data-delete-recipe]");
      if (nav) { state.currentView = nav.dataset.view; saveAndRender(); }
      else if (trip) { state.activeTrip = trip.dataset.trip; saveAndRender(); }
      else if (filter) { state.recipeFilter = filter.dataset.filter; saveAndRender(); }
      else if (swap) swapRecipe(Number(swap.dataset.swapDay), swap.dataset.swapSlot);
      else if (deleted) deleteRecipe(deleted.dataset.deleteRecipe);
    });
    document.addEventListener("change", (event) => {
      const checkbox = event.target.closest("[data-check]");
      if (!checkbox) return;
      state.checks[checkbox.dataset.check] = checkbox.checked;
      saveAndRender();
    });

    function toast(message) {
      el.toast.textContent = message;
      el.toast.classList.add("is-visible");
      clearTimeout(toast.timer);
      toast.timer = setTimeout(() => el.toast.classList.remove("is-visible"), 2200);
    }

    render();
  }

  function getElements() {
    const q = (selector) => document.querySelector(selector);
    return {
      appShell: q(".app-shell"),
      navButtons: [...document.querySelectorAll(".app-nav-btn[data-view]")],
      todayPanel: q("#todayPanel"), todaySummary: q("#todaySummary"), weekStart: q("#weekStart"),
      mainDay: q("#mainDay"), topUpDay: q("#topUpDay"), targetMe: q("#targetMe"), targetPartner: q("#targetPartner"), riceEnergy: q("#riceEnergy"),
      recipeMetric: q("#recipeMetric"), customMetric: q("#customMetric"), calorieMetric: q("#calorieMetric"), calorieSummary: q("#calorieSummary"), tripSummary: q("#tripSummary"), checkedMetric: q("#checkedMetric"), checkedSummary: q("#checkedSummary"),
      planGrid: q("#planGrid"), tripTabs: q("#tripTabs"), shoppingLists: q("#shoppingLists"), recipeFilters: q("#recipeFilters"), recipeSearch: q("#recipeSearch"), recipeGrid: q("#recipeGrid"),
      recipeForm: q("#recipeForm"), recipeName: q("#recipeName"), typeBreakfast: q("#typeBreakfast"), typeMain: q("#typeMain"), recipeEnergy: q("#recipeEnergy"), recipeProtein: q("#recipeProtein"), recipeTags: q("#recipeTags"), recipeIngredients: q("#recipeIngredients"), recipeSteps: q("#recipeSteps"),
      aiImport: q("#aiImport"), importRecipes: q("#importRecipes"), exportRecipes: q("#exportRecipes"), copyAiPrompt: q("#copyAiPrompt"),
      syncStatus: q("#syncStatus"), syncCode: q("#syncCode"), createSyncCode: q("#createSyncCode"), connectSyncCode: q("#connectSyncCode"), saveSyncCode: q("#saveSyncCode"), loadSyncCode: q("#loadSyncCode"), generatePlan: q("#generatePlan"), toast: q("#toast"),
    };
  }

  function emptyBlock(title, text) { return `<div class="empty-state"><strong>${esc(title)}</strong><p>${esc(text)}</p></div>`; }
  function mealCard(label, recipe, dayIndex, slot) {
    if (!recipe) return `<article class="meal-card"><header><span>${esc(label)}</span><h4>未安排</h4></header><div class="meal-body"><p>这个餐位没有可用菜谱。</p></div></article>`;
    return `<article class="meal-card"><header><div><span>${esc(label)}</span><h4>${esc(recipe.name)}</h4></div><strong>${Math.round(recipe.energyKj)} kJ</strong></header><div class="meal-body"><div><b>食材</b><p>${esc(recipe.ingredients.map((item) => item.name).join("、") || "未填写")}</p></div><div><b>步骤</b><ol>${recipe.steps.slice(0, 3).map((step) => `<li>${esc(step)}</li>`).join("") || "<li>未填写</li>"}</ol></div></div><button type="button" data-swap-day="${dayIndex}" data-swap-slot="${slot}">换一个</button></article>`;
  }
  function slotLabel(slot, label, index) { if (slot === "lunch") return index === 0 ? "午餐 · 备餐" : "午餐 · 昨晚带饭"; return slot === "dinner" ? "晚餐 · 做 4 份" : label; }
  function loadState() { try { return normalizeState(JSON.parse(localStorage.getItem(STORAGE_KEY)) || createInitialState()); } catch { return createInitialState(); } }
  function parseIsoDate(iso) { const [y, m, d] = clean(iso).split("-").map(Number); return y && m && d ? new Date(y, m - 1, d) : new Date(); }
  function getMondayIso(date) { const copy = new Date(date); const day = copy.getDay() || 7; copy.setDate(copy.getDate() - day + 1); return `${copy.getFullYear()}-${String(copy.getMonth() + 1).padStart(2, "0")}-${String(copy.getDate()).padStart(2, "0")}`; }
  function addDays(date, count) { const copy = new Date(date); copy.setDate(copy.getDate() + count); return copy; }
  function todayIndex(start) { const now = new Date(); const diff = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(start.getFullYear(), start.getMonth(), start.getDate())) / 86400000); return diff < 0 || diff > 6 ? 0 : diff; }
  function getWeekSeed(weekStart) { const date = parseIsoDate(weekStart); return Math.floor((date - new Date(date.getFullYear(), 0, 1)) / 86400000 / 7); }
  function monthDay(date) { return `${date.getMonth() + 1}/${date.getDate()}`; }
  function clean(value) { return String(value ?? "").trim(); }
  function num(value, fallback = 0) { const number = Number(value); return Number.isFinite(number) ? number : fallback; }
  function toList(value) { if (Array.isArray(value)) return value.map(clean).filter(Boolean); if (typeof value === "string") return value.split(/[\n,，、]/).map(clean).filter(Boolean); return []; }
  function unique(items) { return [...new Set(items)]; }
  function isPantry(store) { return /^(已有|常备|家里|pantry)$/i.test(clean(store)); }
  function sortItems(items) { return items.sort((a, b) => a.store.localeCompare(b.store, "zh-Hans") || a.name.localeCompare(b.name, "zh-Hans")); }
  function groupBy(items, getKey) { const map = new Map(); items.forEach((item) => { const key = getKey(item); if (!map.has(key)) map.set(key, []); map.get(key).push(item); }); return map; }
  function upsert(current, incoming) { const map = new Map(current.map((recipe) => [recipe.id, recipe])); incoming.forEach((recipe) => map.set(recipe.id, recipe)); return [...map.values()]; }
  function itemKey(item) { return `${item.store}|${item.name}|${item.unit}|${Math.round(item.amount * 100)}`; }
  function amount(value) { return value ? (Number.isInteger(value) ? String(value) : value.toFixed(1).replace(/\.0$/, "")) : "按需"; }
  function typeLabel(type) { return type === "breakfast" ? "早餐" : "中/晚餐"; }
  function hash(text) { let value = 0; for (let i = 0; i < text.length; i += 1) value = (value * 31 + text.charCodeAt(i)) >>> 0; return value.toString(36); }
  function esc(value) { return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;"); }
  function copy(text) { navigator.clipboard?.writeText(text).catch(() => {}); }
  function toBase64(text) { if (typeof Buffer !== "undefined") return Buffer.from(text, "utf8").toString("base64"); const bytes = new TextEncoder().encode(text); let binary = ""; bytes.forEach((byte) => { binary += String.fromCharCode(byte); }); return btoa(binary); }
  function fromBase64(text) { if (typeof Buffer !== "undefined") return Buffer.from(text, "base64").toString("utf8"); const binary = atob(text); return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0))); }

  const api = { createInitialState, normalizeRecipe, importRecipesFromJson, generateWeekPlan, buildShoppingGroups, encodeSyncState, decodeSyncState, initApp };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.HealthyRecipeApp = api;
  if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", initApp);
})(typeof window !== "undefined" ? window : globalThis);
