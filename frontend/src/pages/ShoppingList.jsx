import { useEffect, useState } from "react";
import api from "../api/axios";
import RecipeCard from "../components/RecipeCard";

export default function ShoppingList() {
  const [recipes, setRecipes] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [list, setList] = useState(null);
  const [checked, setChecked] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/recipes").then(({ data }) => setRecipes(data));
  }, []);

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleFavorite = async (id) => {
    const { data } = await api.put(`/recipes/${id}/favorite`);
    setRecipes((prev) => prev.map((r) => (r._id === id ? data : r)));
  };

  const generateList = async () => {
    if (selectedIds.length === 0) return;
    setLoading(true);
    try {
      const { data } = await api.post("/shopping-list", { recipeIds: selectedIds });
      setList(data);
      setChecked({});
    } finally {
      setLoading(false);
    }
  };

  const toggleChecked = (name) => setChecked((prev) => ({ ...prev, [name]: !prev[name] }));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-[var(--color-charcoal)] mb-1">Shopping List</h1>
      <p className="text-sm text-gray-500 mb-6">Select the recipes you're cooking this week, then generate a combined list.</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            {recipes.map((recipe) => (
              <RecipeCard
                key={recipe._id}
                recipe={recipe}
                onToggleFavorite={toggleFavorite}
                selectable
                selected={selectedIds.includes(recipe._id)}
                onToggleSelect={toggleSelect}
              />
            ))}
          </div>

          <button
            onClick={generateList}
            disabled={selectedIds.length === 0 || loading}
            className="w-full sm:w-auto bg-[var(--color-terracotta)] text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-[var(--color-terracotta-dark)] transition disabled:opacity-50"
          >
            {loading ? "Generating..." : `Generate Shopping List (${selectedIds.length} selected)`}
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-orange-100 shadow-sm p-5 h-fit sticky top-20">
          <h2 className="font-semibold text-[var(--color-charcoal)] mb-3">Your List</h2>
          {!list ? (
            <p className="text-sm text-gray-400">Select recipes and generate a list to see it here.</p>
          ) : (
            <>
              <p className="text-xs text-gray-400 mb-3">From: {list.recipeTitles.join(", ")}</p>
              <ul className="space-y-2">
                {list.items.map((item) => (
                  <li key={`${item.name}-${item.unit}`} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={!!checked[item.name]}
                      onChange={() => toggleChecked(item.name)}
                      className="accent-[var(--color-terracotta)]"
                    />
                    <span className={`text-sm flex-1 ${checked[item.name] ? "line-through text-gray-300" : "text-gray-700"}`}>
                      {item.name}
                    </span>
                    <span className="text-xs text-gray-400">
                      {item.quantity} {item.unit}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
