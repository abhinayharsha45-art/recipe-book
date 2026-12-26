import express from "express";
import Recipe from "../models/Recipe.js";
import protect from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

// @route   POST /api/shopping-list
// body: { recipeIds: ["id1", "id2", ...] }
router.post("/", async (req, res) => {
  try {
    const { recipeIds } = req.body;

    if (!Array.isArray(recipeIds) || recipeIds.length === 0) {
      return res.status(400).json({ message: "recipeIds must be a non-empty array" });
    }

    const recipes = await Recipe.find({
      _id: { $in: recipeIds },
      userId: req.user._id,
    });

    // Merge ingredients: same name (normalized) + same unit => add quantities.
    // Different units for the same ingredient are kept as separate lines.
    const merged = {};

    recipes.forEach((recipe) => {
      recipe.ingredients.forEach((ing) => {
        const normalizedName = ing.name.trim().toLowerCase();
        const normalizedUnit = (ing.unit || "").trim().toLowerCase();
        const key = `${normalizedName}|${normalizedUnit}`;

        if (merged[key]) {
          merged[key].quantity += ing.quantity;
        } else {
          merged[key] = {
            name: ing.name.trim(),
            unit: ing.unit || "",
            quantity: ing.quantity,
          };
        }
      });
    });

    const shoppingList = Object.values(merged).sort((a, b) => a.name.localeCompare(b.name));

    res.json({
      recipeCount: recipes.length,
      recipeTitles: recipes.map((r) => r.title),
      items: shoppingList,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
