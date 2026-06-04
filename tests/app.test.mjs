import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const {
  createInitialState,
  normalizeRecipe,
  importRecipesFromJson,
  getSeedRecipes,
  generateWeekPlan,
  buildShoppingGroups,
  normalizeHealthProfile,
  analyzeRecipeForHealth,
  encodeSyncState,
  decodeSyncState,
  deleteRecipeFromState,
} = require("../app.js");

test("initial state starts with 50 built-in recipes", () => {
  const state = createInitialState("2026-05-11");
  const hunanRecipes = state.customRecipes.filter((recipe) => recipe.tags.includes("湘菜"));
  const fatLossRecipes = state.customRecipes.filter((recipe) => recipe.tags.includes("减脂"));
  const breakfastRecipes = state.customRecipes.filter((recipe) => recipe.types.includes("breakfast"));
  const mainRecipes = state.customRecipes.filter((recipe) => recipe.types.includes("main"));

  assert.equal(state.customRecipes.length, 50);
  assert.equal(hunanRecipes.length, 20);
  assert.equal(fatLossRecipes.length, 20);
  assert.equal(breakfastRecipes.length, 10);
  assert.equal(mainRecipes.length, 40);
  assert.ok(hunanRecipes.every((recipe) => recipe.types.length === 1 && recipe.types[0] === "main"));
  assert.ok(fatLossRecipes.every((recipe) => recipe.types.length === 1 && recipe.types[0] === "main"));
  assert.equal(state.plan, null);
  assert.equal(state.currentView, "home");
});

test("built-in recipes include required recipe fields", () => {
  const recipes = getSeedRecipes();

  assert.equal(recipes.length, 50);
  recipes.forEach((recipe) => {
    assert.ok(recipe.id);
    assert.ok(recipe.name);
    assert.equal(recipe.source, "seed");
    assert.equal(recipe.types.length, 1);
    assert.ok(["breakfast", "main"].includes(recipe.types[0]));
    assert.ok(recipe.energyKj > 0);
    assert.ok(recipe.protein > 0);
    assert.ok(recipe.tags.length >= 2);
    assert.ok(recipe.ingredients.length >= 3);
    assert.ok(recipe.steps.length >= 3);
    recipe.ingredients.forEach((ingredient) => {
      assert.ok(ingredient.name);
      assert.ok(ingredient.amount > 0);
      assert.ok(ingredient.unit);
      assert.ok(ingredient.store);
    });
  });
});

test("normalizes imported healthy recipes", () => {
  const recipe = normalizeRecipe({
    name: "番茄鸡胸糙米碗",
    types: ["main"],
    energyKj: 1880,
    protein: 41,
    tags: ["高蛋白", "快手"],
    ingredients: [{ name: "鸡胸肉", amount: 180, unit: "g", store: "超市" }],
    steps: ["鸡胸煎熟", "配蔬菜和糙米装碗"],
  });

  assert.match(recipe.id, /^r-/);
  assert.equal(recipe.name, "番茄鸡胸糙米碗");
  assert.deepEqual(recipe.types, ["main"]);
  assert.equal(recipe.energyKj, 1880);
  assert.equal(recipe.ingredients[0].store, "超市");
});

test("imports one or more recipes from JSON", () => {
  const imported = importRecipesFromJson(
    JSON.stringify([
      {
        name: "燕麦酸奶杯",
        types: ["breakfast"],
        energyKj: 1200,
        protein: 22,
        tags: ["早餐"],
        ingredients: [{ name: "燕麦", amount: 60, unit: "g", store: "超市" }],
        steps: ["混合后冷藏"],
      },
    ]),
  );

  assert.equal(imported.length, 1);
  assert.equal(imported[0].name, "燕麦酸奶杯");
});

test("generates a seven day plan when breakfast and main recipes exist", () => {
  const breakfast = normalizeRecipe({
    name: "燕麦酸奶杯",
    types: ["breakfast"],
    energyKj: 1200,
    ingredients: [{ name: "燕麦", amount: 60, unit: "g", store: "超市" }],
    steps: ["混合"],
  });
  const main = normalizeRecipe({
    name: "鸡胸蔬菜碗",
    types: ["main"],
    energyKj: 1900,
    ingredients: [{ name: "鸡胸肉", amount: 180, unit: "g", store: "超市" }],
    steps: ["蒸熟"],
  });

  const plan = generateWeekPlan([breakfast, main], "2026-05-11");

  assert.equal(plan.length, 7);
  assert.equal(plan[0].breakfast, breakfast.id);
  assert.equal(plan[0].dinner, main.id);
  assert.equal(plan[1].lunch, main.id);
});

test("generates lunch as an independent main meal instead of previous dinner", () => {
  const breakfast = normalizeRecipe({
    id: "breakfast",
    name: "燕麦酸奶杯",
    types: ["breakfast"],
    energyKj: 1200,
    ingredients: [{ name: "燕麦", amount: 60, unit: "g", store: "超市" }],
    steps: ["混合"],
  });
  const mains = ["午餐菜 A", "晚餐菜 B", "主餐菜 C"].map((name, index) => normalizeRecipe({
    id: `main-${index}`,
    name,
    types: ["main"],
    energyKj: 1800,
    ingredients: [{ name, amount: 1, unit: "份", store: "超市" }],
    steps: ["完成烹饪"],
  }));

  const plan = generateWeekPlan([breakfast, ...mains], "2026-05-11");

  assert.notEqual(plan[1].lunch, plan[0].dinner);
  assert.notEqual(plan[2].lunch, plan[1].dinner);
});

test("shopping groups aggregate non-pantry ingredients by trip", () => {
  const recipes = [
    normalizeRecipe({
      name: "燕麦酸奶杯",
      types: ["breakfast"],
      energyKj: 1200,
      ingredients: [{ name: "燕麦", amount: 60, unit: "g", store: "超市" }],
      steps: ["混合"],
    }),
    normalizeRecipe({
      name: "鸡胸蔬菜碗",
      types: ["main"],
      energyKj: 1900,
      ingredients: [
        { name: "鸡胸肉", amount: 180, unit: "g", store: "超市" },
        { name: "盐", amount: 1, unit: "撮", store: "已有", pantry: true },
      ],
      steps: ["蒸熟"],
    }),
  ];
  const plan = generateWeekPlan(recipes, "2026-05-11");
  const groups = buildShoppingGroups(plan, recipes, 2);

  assert.ok(groups.main.some((item) => item.name === "燕麦"));
  assert.ok(groups.topUp.some((item) => item.name === "鸡胸肉"));
  assert.equal(groups.main.some((item) => item.name === "盐"), false);
});

test("shopping groups skip manually added pantry items", () => {
  const breakfast = normalizeRecipe({
    name: "燕麦酸奶杯",
    types: ["breakfast"],
    energyKj: 1200,
    ingredients: [
      { name: "燕麦", amount: 60, unit: "g", store: "超市" },
      { name: "牛奶", amount: 200, unit: "ml", store: "超市" },
    ],
    steps: ["混合"],
  });
  const main = normalizeRecipe({
    name: "蒜香鸡胸",
    types: ["main"],
    energyKj: 1900,
    ingredients: [
      { name: "鸡胸肉", amount: 180, unit: "g", store: "超市" },
      { name: "蒜末", amount: 5, unit: "g", store: "超市" },
    ],
    steps: ["煎熟"],
  });

  const plan = generateWeekPlan([breakfast, main], "2026-05-11");
  const groups = buildShoppingGroups(plan, [breakfast, main], 2, "周三", ["牛奶", "蒜"]);
  const names = [...groups.main, ...groups.topUp].map((item) => item.name);

  assert.ok(names.includes("燕麦"));
  assert.ok(names.includes("鸡胸肉"));
  assert.equal(names.includes("牛奶"), false);
  assert.equal(names.includes("蒜末"), false);
});

test("shopping groups split by Monday-Wednesday and Thursday-Sunday for Wednesday top-up", () => {
  const dayNames = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const makeRecipe = (id, name, type) => normalizeRecipe({
    id,
    name,
    types: [type],
    energyKj: 1200,
    protein: 20,
    ingredients: [{ name, amount: 1, unit: "份", store: "超市" }],
    steps: ["准备食材", "完成烹饪"],
  });
  const breakfasts = dayNames.map((day, index) => makeRecipe(`breakfast-${index}`, `${day}早餐材料`, "breakfast"));
  const lunches = dayNames.map((day, index) => makeRecipe(`lunch-${index}`, `${day}午餐材料`, "main"));
  const dinners = dayNames.map((day, index) => makeRecipe(`dinner-${index}`, `${day}晚餐材料`, "main"));
  const plan = dayNames.map((day, index) => ({
    day,
    breakfast: breakfasts[index].id,
    lunch: lunches[index].id,
    dinner: dinners[index].id,
  }));

  const groups = buildShoppingGroups(plan, [...breakfasts, ...lunches, ...dinners], 2, "周三");
  const mainNames = groups.main.map((item) => item.name);
  const topUpNames = groups.topUp.map((item) => item.name);
  const findAmount = (items, name) => items.find((item) => item.name === name)?.amount;

  assert.ok(mainNames.includes("周一早餐材料"));
  assert.ok(mainNames.includes("周一午餐材料"));
  assert.ok(mainNames.includes("周二午餐材料"));
  assert.ok(mainNames.includes("周三午餐材料"));
  assert.ok(mainNames.includes("周三晚餐材料"));
  assert.equal(mainNames.includes("周四早餐材料"), false);
  assert.equal(mainNames.includes("周四午餐材料"), false);
  assert.equal(mainNames.includes("周四晚餐材料"), false);
  assert.ok(topUpNames.includes("周四早餐材料"));
  assert.ok(topUpNames.includes("周四午餐材料"));
  assert.ok(topUpNames.includes("周日晚餐材料"));
  assert.equal(topUpNames.includes("周三晚餐材料"), false);
  assert.equal(findAmount(groups.main, "周一晚餐材料"), 2);
  assert.equal(findAmount(groups.main, "周一午餐材料"), 2);
});

test("normalizes a health profile from selected options and free text", () => {
  const profile = normalizeHealthProfile({
    conditions: ["高血压"],
    allergies: "花生，虾仁",
    avoidIngredients: ["内脏"],
    goals: "低盐,高蛋白",
    notes: "尿酸偏高，医生让少吃海鲜",
  });

  assert.deepEqual(profile.conditions, ["高血压", "痛风/尿酸"]);
  assert.deepEqual(profile.allergies, ["花生", "虾仁"]);
  assert.deepEqual(profile.avoidIngredients, ["内脏", "海鲜"]);
  assert.deepEqual(profile.goals, ["低盐", "高蛋白"]);
  assert.equal(profile.notes, "尿酸偏高，医生让少吃海鲜");
});

test("normalizes V1.1 health conditions, goals, and strictness levels", () => {
  const profile = normalizeHealthProfile({
    conditions: ["脂肪肝", "反酸", "便秘", "贫血", "孕期"],
    goals: "高纤维,补铁,控油,少刺激",
    notes: "胃酸反流，医生建议少吃咖啡",
    strictness: "careful",
  });

  assert.deepEqual(profile.conditions, ["高血脂/脂肪肝", "胃酸反流", "便秘", "贫血", "孕期慎食"]);
  assert.deepEqual(profile.goals, ["高纤维", "补铁", "控油", "少刺激"]);
  assert.deepEqual(profile.avoidIngredients, ["咖啡"]);
  assert.equal(profile.strictness, "careful");
});

test("health analysis marks allergy and avoid ingredients as not recommended", () => {
  const recipe = normalizeRecipe({
    name: "花生虾仁鸡丁",
    types: ["main"],
    energyKj: 1900,
    protein: 35,
    tags: ["高蛋白"],
    ingredients: [
      { name: "花生", amount: 50, unit: "g", store: "超市" },
      { name: "虾仁", amount: 120, unit: "g", store: "超市" },
    ],
    steps: ["炒熟"],
  });
  const profile = normalizeHealthProfile({
    allergies: ["花生"],
    avoidIngredients: ["虾仁"],
  });

  const result = analyzeRecipeForHealth(recipe, profile);

  assert.equal(result.level, "avoid");
  assert.ok(result.reasons.some((reason) => reason.includes("花生")));
  assert.ok(result.reasons.some((reason) => reason.includes("虾仁")));
});

test("health analysis explains risk and gives replacement suggestions", () => {
  const recipe = normalizeRecipe({
    name: "腊肠油炸白米饭",
    types: ["main"],
    energyKj: 2600,
    protein: 18,
    tags: ["油炸"],
    ingredients: [
      { name: "腊肠", amount: 100, unit: "g", store: "超市" },
      { name: "白米饭", amount: 180, unit: "g", store: "超市" },
    ],
    steps: ["油炸后装盘"],
  });
  const profile = normalizeHealthProfile({
    conditions: ["高血脂/脂肪肝"],
    goals: ["低脂"],
  });

  const result = analyzeRecipeForHealth(recipe, profile);

  assert.equal(result.level, "caution");
  assert.ok(result.reasons.some((reason) => reason.includes("高血脂/脂肪肝")));
  assert.ok(result.suggestions.some((suggestion) => suggestion.includes("鸡胸肉") || suggestion.includes("瘦肉")));
  assert.ok(result.suggestions.some((suggestion) => suggestion.includes("蒸") || suggestion.includes("炖")));
});

test("weekly plan prefers health suitable recipes over not recommended recipes", () => {
  const breakfast = normalizeRecipe({
    name: "燕麦鸡蛋杯",
    types: ["breakfast"],
    energyKj: 1300,
    protein: 25,
    ingredients: [{ name: "燕麦", amount: 50, unit: "g", store: "超市" }],
    steps: ["混合"],
  });
  const avoidMain = normalizeRecipe({
    name: "花生鸡丁",
    types: ["main"],
    energyKj: 1800,
    protein: 34,
    ingredients: [{ name: "花生", amount: 50, unit: "g", store: "超市" }],
    steps: ["炒熟"],
  });
  const suitableMain = normalizeRecipe({
    name: "清蒸鸡胸",
    types: ["main"],
    energyKj: 1600,
    protein: 42,
    tags: ["清淡", "高蛋白"],
    ingredients: [{ name: "鸡胸肉", amount: 180, unit: "g", store: "超市" }],
    steps: ["蒸熟"],
  });

  const plan = generateWeekPlan([breakfast, avoidMain, suitableMain], "2026-05-11", {
    healthProfile: normalizeHealthProfile({ allergies: ["花生"] }),
  });
  const mealIds = plan.flatMap((day) => [day.lunch, day.dinner]);

  assert.equal(mealIds.includes(avoidMain.id), false);
  assert.ok(mealIds.every((id) => id === suitableMain.id));
});

test("careful strictness uses low risk recipes before caution recipes when possible", () => {
  const breakfast = normalizeRecipe({
    name: "燕麦鸡蛋杯",
    types: ["breakfast"],
    energyKj: 1300,
    protein: 25,
    tags: ["高纤维"],
    ingredients: [{ name: "燕麦", amount: 50, unit: "g", store: "超市" }],
    steps: ["混合"],
  });
  const cautionMain = normalizeRecipe({
    name: "油炸五花肉",
    types: ["main"],
    energyKj: 2600,
    protein: 22,
    tags: ["油炸"],
    ingredients: [{ name: "五花肉", amount: 160, unit: "g", store: "超市" }],
    steps: ["油炸"],
  });
  const lowRiskMain = normalizeRecipe({
    name: "清蒸鸡胸蔬菜",
    types: ["main"],
    energyKj: 1650,
    protein: 42,
    tags: ["清淡", "低脂", "高蛋白"],
    ingredients: [{ name: "鸡胸肉", amount: 180, unit: "g", store: "超市" }],
    steps: ["蒸熟"],
  });

  const plan = generateWeekPlan([breakfast, cautionMain, lowRiskMain], "2026-05-11", {
    healthProfile: normalizeHealthProfile({ conditions: ["高血脂/脂肪肝"], strictness: "careful" }),
  });
  const mealIds = plan.flatMap((day) => [day.lunch, day.dinner]);

  assert.equal(mealIds.includes(cautionMain.id), false);
  assert.ok(mealIds.every((id) => id === lowRiskMain.id));
});

test("sync code round-trips app state", () => {
  const state = createInitialState("2026-05-11");
  state.customRecipes = [
    normalizeRecipe({
      name: "鸡胸蔬菜碗",
      types: ["main"],
      energyKj: 1900,
      ingredients: [{ name: "鸡胸肉", amount: 180, unit: "g", store: "超市" }],
      steps: ["蒸熟"],
    }),
  ];
  state.healthProfile = normalizeHealthProfile({
    conditions: ["高血压"],
    allergies: ["花生"],
    goals: ["低盐"],
  });
  state.pantryItems = ["盐", "蒜末"];

  const code = encodeSyncState(state);
  const decoded = decodeSyncState(code);

  assert.ok(decoded.customRecipes.some((recipe) => recipe.name === "鸡胸蔬菜碗"));
  assert.equal(decoded.weekStart, "2026-05-11");
  assert.deepEqual(decoded.healthProfile.conditions, ["高血压"]);
  assert.deepEqual(decoded.healthProfile.allergies, ["花生"]);
  assert.deepEqual(decoded.healthProfile.goals, ["低盐"]);
  assert.deepEqual(decoded.pantryItems, ["盐", "蒜末"]);
});

test("deletes built-in recipes and keeps deletion through sync state", () => {
  const state = createInitialState("2026-05-11");
  const deletedId = state.customRecipes[0].id;

  const next = deleteRecipeFromState(state, deletedId);
  const decoded = decodeSyncState(encodeSyncState(next));

  assert.equal(next.customRecipes.some((recipe) => recipe.id === deletedId), false);
  assert.ok(next.deletedRecipeIds.includes(deletedId));
  assert.equal(decoded.customRecipes.some((recipe) => recipe.id === deletedId), false);
  assert.ok(decoded.deletedRecipeIds.includes(deletedId));
});
