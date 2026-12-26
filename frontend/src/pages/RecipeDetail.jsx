import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

export default function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [servings, setServings] = useState(1);
  const [copied, setCopied] = useState(false);
  const [shareBusy, setShareBusy] = useState(false);

  useEffect(() => {
    api.get(`/recipes/${id}`).then(({ data }) => {
      setRecipe(data);
      setServings(data.servings);
    });
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Delete this recipe?")) return;
    await api.delete(`/recipes/${id}`);
    navigate("/");
  };

  const toggleFavorite = async () => {
    const { data } = await api.put(`/recipes/${id}/favorite`);
    setRecipe(data);
  };

  const handleShare = async () => {
    setShareBusy(true);
    try {
      const { data } = await api.put(`/recipes/${id}/share`);
      setRecipe(data);
    } finally {
      setShareBusy(false);
    }
  };

  const handleUnshare = async () => {
    setShareBusy(true);
    try {
      const { data } = await api.put(`/recipes/${id}/unshare`);
      setRecipe(data);
      setCopied(false);
    } finally {
      setShareBusy(false);
    }
  };

  const copyLink = async (link) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard API may be unavailable; the link is still shown to copy manually
    }
  };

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

  const shareLink = recipe.shareToken ? `${window.location.origin}/share/${recipe.shareToken}` : null;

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
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-2xl font-bold text-[var(--color-charcoal)]">{recipe.title}</h1>
            <button onClick={toggleFavorite} className="text-2xl shrink-0">
              {recipe.isFavorite ? "❤️" : "🤍"}
            </button>
          </div>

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

          <div className="mt-6 bg-orange-50 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-[var(--color-charcoal)] text-sm">Share this recipe</h2>
              {recipe.isPublic ? (
                <button
                  onClick={handleUnshare}
                  disabled={shareBusy}
                  className="text-xs font-medium text-red-500 hover:underline disabled:opacity-50"
                >
                  Stop sharing
                </button>
              ) : (
                <button
                  onClick={handleShare}
                  disabled={shareBusy}
                  className="text-xs font-medium text-[var(--color-terracotta)] hover:underline disabled:opacity-50"
                >
                  Share
                </button>
              )}
            </div>
            {recipe.isPublic && shareLink && (
              <div className="flex items-center gap-2 mt-2">
                <input
                  readOnly
                  value={shareLink}
                  className="flex-1 text-xs bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600"
                  onFocus={(e) => e.target.select()}
                />
                <button
                  onClick={() => copyLink(shareLink)}
                  className="text-xs font-medium bg-white border border-gray-200 rounded-lg px-3 py-1.5 hover:border-[var(--color-terracotta)]"
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            )}
            {!recipe.isPublic && (
              <p className="text-xs text-gray-400 mt-1">
                Anyone with the link can view this recipe without logging in, and it'll also appear
                under your name on the Discover feed.
              </p>
            )}
          </div>

          <div className="flex gap-3 mt-6">
            <Link
              to={`/recipes/${id}/edit`}
              className="flex-1 text-center bg-white border border-gray-200 text-gray-700 py-2 rounded-lg text-sm font-medium hover:border-[var(--color-terracotta)] transition"
            >
              Edit
            </Link>
            <button
              onClick={handleDelete}
              className="flex-1 bg-white border border-red-200 text-red-500 py-2 rounded-lg text-sm font-medium hover:bg-red-50 transition"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
