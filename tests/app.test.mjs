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
  encodeSyncState,
  decodeSyncState,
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

  const code = encodeSyncState(state);
  const decoded = decodeSyncState(code);

  assert.ok(decoded.customRecipes.some((recipe) => recipe.name === "鸡胸蔬菜碗"));
  assert.equal(decoded.weekStart, "2026-05-11");
});
