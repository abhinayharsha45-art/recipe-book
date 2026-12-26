import express from "express";
import mongoose from "mongoose";
import User from "../models/User.js";
import Recipe from "../models/Recipe.js";

const router = express.Router();

// @route   GET /api/users/:id  (public profile - no login required)
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = await User.findById(req.params.id).select("name");
    if (!user) return res.status(404).json({ message: "User not found" });

    const publicRecipes = await Recipe.find({ userId: user._id, isPublic: true }).sort({
      createdAt: -1,
    });

    res.json({
      _id: user._id,
      name: user.name,
      recipes: publicRecipes,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
