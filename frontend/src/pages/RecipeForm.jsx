import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

export default function RecipeForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [servings, setServings] = useState(4);
  const [ingredients, setIngredients] = useState([{ name: "", quantity: "", unit: "" }]);
  const [steps, setSteps] = useState([""]);
  const [tags, setTags] = useState("");
  const [prepTime, setPrepTime] = useState(0);
  const [cookTime, setCookTime] = useState(0);
  const [difficulty, setDifficulty] = useState("medium");
  const [photoFile, setPhotoFile] = useState(null);
  const [existingPhoto, setExistingPhoto] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isEdit) {
      api.get(`/recipes/${id}`).then(({ data }) => {
        setTitle(data.title);
        setServings(data.servings);
        setIngredients(data.ingredients.length ? data.ingredients : [{ name: "", quantity: "", unit: "" }]);
        setSteps(data.steps.length ? data.steps : [""]);
        setTags(data.tags.join(", "));
        setPrepTime(data.prepTime || 0);
        setCookTime(data.cookTime || 0);
        setDifficulty(data.difficulty || "medium");
        setExistingPhoto(data.photoUrl);
      });
    }
  }, [id, isEdit]);

  const updateIngredient = (index, field, value) => {
    setIngredients((prev) => prev.map((ing, i) => (i === index ? { ...ing, [field]: value } : ing)));
  };

  const addIngredient = () => setIngredients((prev) => [...prev, { name: "", quantity: "", unit: "" }]);
  const removeIngredient = (index) => setIngredients((prev) => prev.filter((_, i) => i !== index));

  const updateStep = (index, value) => {
    setSteps((prev) => prev.map((s, i) => (i === index ? value : s)));
  };
  const addStep = () => setSteps((prev) => [...prev, ""]);
  const removeStep = (index) => setSteps((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("servings", servings);
      formData.append(
        "ingredients",
        JSON.stringify(
          ingredients
            .filter((ing) => ing.name.trim())
            .map((ing) => ({ ...ing, quantity: Number(ing.quantity) || 0 }))
        )
      );
      formData.append("steps", JSON.stringify(steps.filter((s) => s.trim())));
      formData.append(
        "tags",
        JSON.stringify(
          tags
            .split(",")
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean)
        )
      );
      formData.append("prepTime", prepTime || 0);
      formData.append("cookTime", cookTime || 0);
      formData.append("difficulty", difficulty);
      if (photoFile) formData.append("photo", photoFile);

      if (isEdit) {
        await api.put(`/recipes/${id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await api.post("/recipes", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-[var(--color-charcoal)] mb-6">
        {isEdit ? "Edit Recipe" : "Add a New Recipe"}
      </h1>

      {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-3 py-2 mb-4">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-2xl border border-orange-100 p-6 shadow-sm">
        <div>
          <label className="text-sm font-medium text-gray-700">Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-terracotta)]"
            placeholder="e.g. Grandma's Lasagna"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Servings</label>
            <input
              type="number"
              min={1}
              required
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-terracotta)]"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Photo</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhotoFile(e.target.files[0])}
              className="mt-1 w-full text-xs"
            />
            {existingPhoto && !photoFile && (
              <img src={existingPhoto} alt="current" className="mt-2 h-16 w-16 object-cover rounded-lg" />
            )}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700">Tags (comma separated)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-terracotta)]"
            placeholder="dinner, quick, vegetarian"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Prep time (min)</label>
            <input
              type="number"
              min={0}
              value={prepTime}
              onChange={(e) => setPrepTime(e.target.value)}
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-terracotta)]"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Cook time (min)</label>
            <input
              type="number"
              min={0}
              value={cookTime}
              onChange={(e) => setCookTime(e.target.value)}
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-terracotta)]"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-terracotta)]"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">Ingredients</label>
            <button type="button" onClick={addIngredient} className="text-xs text-[var(--color-terracotta)] font-medium">
              + Add ingredient
            </button>
          </div>
          <div className="space-y-2">
            {ingredients.map((ing, i) => (
              <div key={i} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Flour"
                  value={ing.name}
                  onChange={(e) => updateIngredient(i, "name", e.target.value)}
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-terracotta)]"
                />
                <input
                  type="number"
                  placeholder="Qty"
                  value={ing.quantity}
                  onChange={(e) => updateIngredient(i, "quantity", e.target.value)}
                  className="w-20 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-terracotta)]"
                />
                <input
                  type="text"
                  placeholder="unit"
                  value={ing.unit}
                  onChange={(e) => updateIngredient(i, "unit", e.target.value)}
                  className="w-20 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-terracotta)]"
                />
                {ingredients.length > 1 && (
                  <button type="button" onClick={() => removeIngredient(i)} className="text-gray-400 hover:text-red-500 px-1">
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">Steps</label>
            <button type="button" onClick={addStep} className="text-xs text-[var(--color-terracotta)] font-medium">
              + Add step
            </button>
          </div>
          <div className="space-y-2">
            {steps.map((step, i) => (
              <div key={i} className="flex gap-2">
                <span className="text-sm text-gray-400 mt-2 w-5 shrink-0">{i + 1}.</span>
                <textarea
                  rows={2}
                  value={step}
                  onChange={(e) => updateStep(i, e.target.value)}
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-terracotta)]"
                  placeholder="Describe this step..."
                />
                {steps.length > 1 && (
                  <button type="button" onClick={() => removeStep(i)} className="text-gray-400 hover:text-red-500 px-1">
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[var(--color-terracotta)] text-white py-2.5 rounded-lg font-medium hover:bg-[var(--color-terracotta-dark)] transition disabled:opacity-60"
        >
          {loading ? "Saving..." : isEdit ? "Save Changes" : "Save Recipe"}
        </button>
      </form>
    </div>
  );
}
