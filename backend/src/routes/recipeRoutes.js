import express from "express";
import crypto from "crypto";
import Recipe from "../models/Recipe.js";
import protect from "../middleware/auth.js";
import upload from "../middleware/upload.js";
import { calculateRecipeNutrition } from "../utils/nutritionCalculator.js";

const router = express.Router();

// @route   GET /api/recipes/share/:token  (PUBLIC - no login required)
// Must be declared before `router.use(protect)` below so it stays public.
router.get("/share/:token", async (req, res) => {
  try {
    const recipe = await Recipe.findOne({ shareToken: req.params.token, isPublic: true });
    if (!recipe) return res.status(404).json({ message: "Shared recipe not found" });
    res.json(recipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/recipes/feed  (PUBLIC - "Discover" feed)
// Shows public recipes from all users, newest first.
router.get("/feed", async (req, res) => {
  try {
    const recipes = await Recipe.find({ isPublic: true })
      .sort({ createdAt: -1 })
      .limit(60)
      .populate("userId", "name");

    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Everything below requires login
router.use(protect);

// @route   GET /api/recipes?search=&tag=&favorite=true
// `tag` may be a single tag or a comma-separated list; multiple tags are
// matched with AND logic (a recipe must have every listed tag).
router.get("/", async (req, res) => {
  try {
    const { search, tag, favorite } = req.query;
    const query = { userId: req.user._id };

    if (tag) {
      const tagList = tag
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      if (tagList.length) query.tags = { $all: tagList };
    }
    if (favorite === "true") query.isFavorite = true;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { "ingredients.name": { $regex: search, $options: "i" } },
      ];
    }

    const recipes = await Recipe.find(query).sort({ createdAt: -1 });
    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/recipes/:id
router.get("/:id", async (req, res) => {
  try {
    const recipe = await Recipe.findOne({ _id: req.params.id, userId: req.user._id });
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });
    res.json(recipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/recipes
router.post("/", upload.single("photo"), async (req, res) => {
  try {
    const { title, servings, ingredients, steps, tags, prepTime, cookTime, difficulty } = req.body;
    const parsedIngredients = ingredients ? JSON.parse(ingredients) : [];

    const recipe = await Recipe.create({
      userId: req.user._id,
      title,
      servings: servings || 4,
      ingredients: parsedIngredients,
      steps: steps ? JSON.parse(steps) : [],
      tags: tags ? JSON.parse(tags) : [],
      photoUrl: req.file ? req.file.path : "",
      nutrition: calculateRecipeNutrition(parsedIngredients),
      prepTime: prepTime || 0,
      cookTime: cookTime || 0,
      difficulty: difficulty || "medium",
    });

    res.status(201).json(recipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/recipes/:id
router.put("/:id", upload.single("photo"), async (req, res) => {
  try {
    const recipe = await Recipe.findOne({ _id: req.params.id, userId: req.user._id });
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });

    const { title, servings, ingredients, steps, tags, isFavorite, prepTime, cookTime, difficulty } = req.body;

    if (title !== undefined) recipe.title = title;
    if (servings !== undefined) recipe.servings = servings;
    if (ingredients !== undefined) {
      recipe.ingredients = JSON.parse(ingredients);
      recipe.nutrition = calculateRecipeNutrition(recipe.ingredients);
    }
    if (steps !== undefined) recipe.steps = JSON.parse(steps);
    if (tags !== undefined) recipe.tags = JSON.parse(tags);
    if (isFavorite !== undefined) recipe.isFavorite = isFavorite;
    if (prepTime !== undefined) recipe.prepTime = prepTime;
    if (cookTime !== undefined) recipe.cookTime = cookTime;
    if (difficulty !== undefined) recipe.difficulty = difficulty;
    if (req.file) recipe.photoUrl = req.file.path;

    const updated = await recipe.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/recipes/:id/favorite
router.put("/:id/favorite", async (req, res) => {
  try {
    const recipe = await Recipe.findOne({ _id: req.params.id, userId: req.user._id });
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });

    recipe.isFavorite = !recipe.isFavorite;
    await recipe.save();
    res.json(recipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/recipes/:id/share  (enable public sharing + feed listing)
router.put("/:id/share", async (req, res) => {
  try {
    const recipe = await Recipe.findOne({ _id: req.params.id, userId: req.user._id });
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });

    if (!recipe.shareToken) {
      recipe.shareToken = crypto.randomBytes(8).toString("hex");
    }
    recipe.isPublic = true;
    await recipe.save();
    res.json(recipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/recipes/:id/unshare  (disable public sharing + feed listing)
router.put("/:id/unshare", async (req, res) => {
  try {
    const recipe = await Recipe.findOne({ _id: req.params.id, userId: req.user._id });
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });

    recipe.isPublic = false;
    recipe.shareToken = undefined;
    await recipe.save();
    res.json(recipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/recipes/:id
router.delete("/:id", async (req, res) => {
  try {
    const recipe = await Recipe.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });
    res.json({ message: "Recipe deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
