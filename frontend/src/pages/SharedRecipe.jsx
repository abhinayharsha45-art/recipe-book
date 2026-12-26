import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";

export default function SharedRecipe() {
  const { token } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [servings, setServings] = useState(1);

  useEffect(() => {
    api
      .get(`/recipes/share/${token}`)
      .then(({ data }) => {
        setRecipe(data);
        setServings(data.servings);
      })
      .catch(() => setNotFound(true));
  }, [token]);

  if (notFound) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-5xl mb-4">🔗</p>
        <h1 className="text-lg font-semibold text-[var(--color-charcoal)]">This link isn't available</h1>
        <p className="text-sm text-gray-500 mt-1">The recipe may no longer be shared, or the link is incorrect.</p>
      </div>
    );
  }

  if (!recipe) return <p className="text-center py-16 text-gray-400">Loading...</p>;

  const scale = servings / recipe.servings;
  const nutrition = recipe.nutrition;
  const hasNutrition = Boolean(nutrition && (nutrition.calories || nutrition.protein || nutrition.carbs || nutrition.fat));
  const perServing = hasNutrition
    ? {
        calories: Math.round((nutrition.calories * scale) / servings),
        protein: Math.round(((nutrition.protein * scale) / servings) * 10) / 10,
        carbs: Math.round(((nutrition.carbs * scale) / servings) * 10) / 10,
        fat: Math.round(((nutrition.fat * scale) / servings) * 10) / 10,
      }
    : null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white rounded-2xl border border-orange-100 shadow-sm overflow-hidden">
        <div className="h-64 bg-orange-50">
          {recipe.photoUrl ? (
            <img src={recipe.photoUrl} alt={recipe.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-7xl">🍽️</div>
          )}
        </div>

        <div className="p-6">
          <span className="text-[11px] uppercase tracking-wide text-[var(--color-terracotta)] font-semibold">
            Shared recipe
          </span>
          <h1 className="text-2xl font-bold text-[var(--color-charcoal)] mt-1">{recipe.title}</h1>

          <div className="flex flex-wrap gap-1.5 mt-2 items-center">
            {recipe.tags.map((tag) => (
              <span key={tag} className="text-xs bg-[var(--color-basil)]/10 text-[var(--color-basil)] px-2 py-0.5 rounded-full">
                {tag}
              </span>
            ))}
            {(recipe.prepTime > 0 || recipe.cookTime > 0) && (
              <span className="text-xs text-gray-500">
                ⏱ {(recipe.prepTime || 0) + (recipe.cookTime || 0)} min
              </span>
            )}
            {recipe.difficulty && (
              <span className="text-xs text-gray-500 capitalize">· {recipe.difficulty}</span>
            )}
          </div>

          <div className="flex items-center gap-3 mt-5 bg-orange-50 rounded-xl p-3">
            <label className="text-sm font-medium text-gray-700">Servings</label>
            <button
              onClick={() => setServings((s) => Math.max(1, s - 1))}
              className="w-8 h-8 rounded-full bg-white border border-gray-200 text-gray-600 hover:border-[var(--color-terracotta)]"
            >
              −
            </button>
            <span className="font-semibold w-6 text-center">{servings}</span>
            <button
              onClick={() => setServings((s) => s + 1)}
              className="w-8 h-8 rounded-full bg-white border border-gray-200 text-gray-600 hover:border-[var(--color-terracotta)]"
            >
              +
            </button>
            <span className="text-xs text-gray-400">(originally serves {recipe.servings})</span>
          </div>

          {hasNutrition && (
            <div className="mt-4 bg-white border border-gray-100 rounded-xl p-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-[var(--color-charcoal)] text-sm">Nutrition (per serving)</h2>
                {nutrition.partial && (
                  <span className="text-[11px] text-gray-400">estimate, some ingredients unmatched</span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2 mt-2 text-center">
                <div className="bg-orange-50 rounded-lg py-2">
                  <div className="text-sm font-semibold text-gray-900">{perServing.calories}</div>
                  <div className="text-[11px] text-gray-500">kcal</div>
                </div>
                <div className="bg-orange-50 rounded-lg py-2">
                  <div className="text-sm font-semibold text-gray-900">{perServing.protein}g</div>
                  <div className="text-[11px] text-gray-500">protein</div>
                </div>
                <div className="bg-orange-50 rounded-lg py-2">
                  <div className="text-sm font-semibold text-gray-900">{perServing.carbs}g</div>
                  <div className="text-[11px] text-gray-500">carbs</div>
                </div>
                <div className="bg-orange-50 rounded-lg py-2">
                  <div className="text-sm font-semibold text-gray-900">{perServing.fat}g</div>
                  <div className="text-[11px] text-gray-500">fat</div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6">
            <h2 className="font-semibold text-[var(--color-charcoal)] mb-2">Ingredients</h2>
            <ul className="space-y-1.5">
              {recipe.ingredients.map((ing, i) => (
                <li key={i} className="text-sm text-gray-700 flex justify-between border-b border-dashed border-gray-100 pb-1.5">
                  <span>{ing.name}</span>
                  <span className="font-medium text-gray-900">
                    {Number((ing.quantity * scale).toFixed(2))} {ing.unit}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6">
            <h2 className="font-semibold text-[var(--color-charcoal)] mb-2">Steps</h2>
            <ol className="space-y-3 list-decimal list-inside">
              {recipe.steps.map((step, i) => (
                <li key={i} className="text-sm text-gray-700">
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
