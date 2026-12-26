import { Link } from "react-router-dom";

const DIFFICULTY_STYLES = {
  easy: "bg-green-50 text-green-700",
  medium: "bg-amber-50 text-amber-700",
  hard: "bg-red-50 text-red-700",
};

export default function RecipeCard({ recipe, onToggleFavorite, selectable, selected, onToggleSelect, publicView }) {
  const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);
  // In a public context (Discover feed, user profiles) a viewer usually
  // doesn't own the recipe, so link to the read-only shared view rather
  // than the private /recipes/:id page (which 404s for non-owners).
  const linkTo = publicView && recipe.shareToken ? `/share/${recipe.shareToken}` : `/recipes/${recipe._id}`;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden hover:shadow-md transition group relative">
      {selectable && (
        <label className="absolute top-3 left-3 z-10 bg-white/90 rounded-full p-1.5 shadow cursor-pointer">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggleSelect(recipe._id)}
            className="w-4 h-4 accent-[var(--color-terracotta)]"
          />
        </label>
      )}

      <Link to={linkTo}>
        <div className="h-44 bg-orange-50 overflow-hidden">
          {recipe.photoUrl ? (
            <img
              src={recipe.photoUrl}
              alt={recipe.title}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-5xl">🍽️</div>
          )}
        </div>
      </Link>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <Link to={linkTo}>
            <h3 className="font-semibold text-[var(--color-charcoal)] hover:text-[var(--color-terracotta)] transition line-clamp-1">
              {recipe.title}
            </h3>
          </Link>
          {onToggleFavorite && (
            <button
              onClick={() => onToggleFavorite(recipe._id)}
              className="text-lg shrink-0"
              title="Toggle favorite"
            >
              {recipe.isFavorite ? "❤️" : "🤍"}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <p className="text-xs text-gray-500">Serves {recipe.servings}</p>
          {totalTime > 0 && (
            <>
              <span className="text-gray-300">·</span>
              <p className="text-xs text-gray-500">⏱ {totalTime} min</p>
            </>
          )}
          {recipe.difficulty && (
            <span
              className={`text-[11px] capitalize px-2 py-0.5 rounded-full font-medium ${
                DIFFICULTY_STYLES[recipe.difficulty] || "bg-gray-50 text-gray-600"
              }`}
            >
              {recipe.difficulty}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 mt-3">
          {recipe.tags?.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-xs bg-[var(--color-basil)]/10 text-[var(--color-basil)] px-2 py-0.5 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>

        {recipe.userId?.name && (
          <p className="text-xs text-gray-400 mt-3">
            by{" "}
            <Link to={`/users/${recipe.userId._id}`} className="text-[var(--color-terracotta)] hover:underline">
              {recipe.userId.name}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
