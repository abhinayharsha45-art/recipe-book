import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import RecipeCard from "../components/RecipeCard";

const COMMON_TAGS = ["breakfast", "lunch", "dinner", "dessert", "quick", "vegetarian"];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "time-asc", label: "Total time: low to high" },
  { value: "time-desc", label: "Total time: high to low" },
];

export default function Dashboard() {
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [activeTags, setActiveTags] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);

  const fetchRecipes = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (activeTags.length) params.tag = activeTags.join(",");
      if (showFavorites) params.favorite = true;
      const { data } = await api.get("/recipes", { params });
      setRecipes(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(fetchRecipes, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, activeTags, showFavorites]);

  const toggleFavorite = async (id) => {
    const { data } = await api.put(`/recipes/${id}/favorite`);
    setRecipes((prev) => prev.map((r) => (r._id === id ? data : r)));
  };

  const toggleTag = (tag) => {
    setActiveTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const totalTime = (r) => (r.prepTime || 0) + (r.cookTime || 0);
  const sortedRecipes = [...recipes].sort((a, b) => {
    if (sortBy === "time-asc") return totalTime(a) - totalTime(b);
    if (sortBy === "time-desc") return totalTime(b) - totalTime(a);
    return 0; // "newest" - backend already sorts by createdAt desc
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-charcoal)]">My Recipes</h1>
          <p className="text-sm text-gray-500">{recipes.length} recipe{recipes.length !== 1 && "s"}</p>
        </div>
        <Link
          to="/recipes/new"
          className="bg-[var(--color-terracotta)] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[var(--color-terracotta-dark)] transition shrink-0 text-center"
        >
          + Add Recipe
        </Link>
      </div>

      <div className="mb-6 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Search by name or ingredient..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border border-gray-200 rounded-full px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-terracotta)]"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-200 rounded-full px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-terracotta)]"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <button
            onClick={() => setShowFavorites((v) => !v)}
            className={`text-xs px-3 py-1.5 rounded-full border transition ${
              showFavorites
                ? "bg-[var(--color-terracotta)] text-white border-[var(--color-terracotta)]"
                : "bg-white text-gray-600 border-gray-200 hover:border-[var(--color-terracotta)]"
            }`}
          >
            ❤️ Favorites
          </button>
          {COMMON_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`text-xs px-3 py-1.5 rounded-full border transition capitalize ${
                activeTags.includes(tag)
                  ? "bg-[var(--color-basil)] text-white border-[var(--color-basil)]"
                  : "bg-white text-gray-600 border-gray-200 hover:border-[var(--color-basil)]"
              }`}
            >
              {tag}
            </button>
          ))}
          {activeTags.length > 1 && (
            <span className="text-xs text-gray-400">matching all {activeTags.length} tags</span>
          )}
        </div>
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm">Loading recipes...</p>
      ) : recipes.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">🍽️</p>
          <p>No recipes found. Try adding one!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {sortedRecipes.map((recipe) => (
            <RecipeCard key={recipe._id} recipe={recipe} onToggleFavorite={toggleFavorite} />
          ))}
        </div>
      )}
    </div>
  );
}
