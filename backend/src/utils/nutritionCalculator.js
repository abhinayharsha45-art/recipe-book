import nutritionData from "../data/nutritionData.js";

// Recognized weight/volume units -> grams (volumes approximated as 1ml = 1g,
// a reasonable estimate for most cooking liquids/batters).
const UNIT_TO_GRAMS = {
  g: 1,
  gram: 1,
  grams: 1,
  kg: 1000,
  kilogram: 1000,
  kilograms: 1000,
  ml: 1,
  milliliter: 1,
  milliliters: 1,
  l: 1000,
  liter: 1000,
  liters: 1000,
  litre: 1000,
  litres: 1000,
  tsp: 4.93,
  teaspoon: 4.93,
  teaspoons: 4.93,
  tbsp: 14.79,
  tablespoon: 14.79,
  tablespoons: 14.79,
  cup: 240,
  cups: 240,
  oz: 28.35,
  ounce: 28.35,
  ounces: 28.35,
  lb: 453.6,
  lbs: 453.6,
  pound: 453.6,
  pounds: 453.6,
  pinch: 0.36,
};

const DEFAULT_UNIT_GRAMS = 50; // fallback "1 piece" weight when nothing else is known

function normalize(text) {
  return (text || "").toString().trim().toLowerCase();
}

// Dice's coefficient (bigram overlap) - a small dependency-free string
// similarity function, used only as a last-resort fuzzy match.
function bigrams(str) {
  const pairs = [];
  for (let i = 0; i < str.length - 1; i++) pairs.push(str.slice(i, i + 2));
  return pairs;
}

function similarity(a, b) {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;

  const bigramsA = bigrams(a);
  const bigramsB = bigrams(b);
  const bPool = [...bigramsB];

  let matches = 0;
  for (const pair of bigramsA) {
    const idx = bPool.indexOf(pair);
    if (idx !== -1) {
      matches++;
      bPool.splice(idx, 1);
    }
  }

  return (2 * matches) / (bigramsA.length + bigramsB.length);
}

function findMatch(ingredientName) {
  const key = normalize(ingredientName);
  if (!key) return null;

  if (nutritionData[key]) return nutritionData[key];

  // try singular form (very basic: drop trailing "s")
  if (key.endsWith("s") && nutritionData[key.slice(0, -1)]) {
    return nutritionData[key.slice(0, -1)];
  }

  const keys = Object.keys(nutritionData);

  // substring match (e.g. "large eggs" contains "egg")
  const substringHit = keys.find((k) => key.includes(k) || k.includes(key));
  if (substringHit) return nutritionData[substringHit];

  // fuzzy match as a last resort
  let best = { key: null, score: 0 };
  for (const k of keys) {
    const score = similarity(key, k);
    if (score > best.score) best = { key: k, score };
  }
  if (best.score >= 0.45) return nutritionData[best.key];

  return null;
}

function gramsForIngredient(ingredient, match) {
  const unit = normalize(ingredient.unit);
  const quantity = Number(ingredient.quantity) || 0;

  if (unit && UNIT_TO_GRAMS[unit]) {
    return quantity * UNIT_TO_GRAMS[unit];
  }

  // No recognized weight/volume unit: treat quantity as a count of "pieces"
  const unitGrams = match.unitGrams || DEFAULT_UNIT_GRAMS;
  return quantity * unitGrams;
}

// Computes total nutrition for a recipe's ingredient list, at the quantities
// as written (i.e. for the recipe's base/original servings).
export function calculateRecipeNutrition(ingredients = []) {
  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  let matchedCount = 0;

  for (const ingredient of ingredients) {
    const match = findMatch(ingredient.name);
    if (!match) continue;

    matchedCount += 1;
    const grams = gramsForIngredient(ingredient, match);
    const factor = grams / 100;

    totals.calories += match.calories * factor;
    totals.protein += match.protein * factor;
    totals.carbs += match.carbs * factor;
    totals.fat += match.fat * factor;
  }

  const round = (n) => Math.round(n * 10) / 10;

  return {
    calories: Math.round(totals.calories),
    protein: round(totals.protein),
    carbs: round(totals.carbs),
    fat: round(totals.fat),
    // true when some ingredients couldn't be matched, so the UI can label
    // the estimate as partial rather than implying full precision
    partial: ingredients.length > 0 && matchedCount < ingredients.length,
  };
}
