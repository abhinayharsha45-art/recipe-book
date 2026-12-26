import mongoose from "mongoose";

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const nutritionSchema = new mongoose.Schema(
  {
    calories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 },
    fat: { type: Number, default: 0 },
    partial: { type: Boolean, default: false },
  },
  { _id: false }
);

const recipeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    photoUrl: { type: String, default: "" },
    servings: { type: Number, required: true, min: 1, default: 4 },
    ingredients: { type: [ingredientSchema], default: [] },
    steps: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    isFavorite: { type: Boolean, default: false },
    nutrition: { type: nutritionSchema, default: () => ({}) },
    isPublic: { type: Boolean, default: false },
    shareToken: { type: String, index: true, unique: true, sparse: true },
    prepTime: { type: Number, default: 0, min: 0 }, // minutes
    cookTime: { type: Number, default: 0, min: 0 }, // minutes
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
  },
  { timestamps: true }
);

recipeSchema.index({ title: "text", "ingredients.name": "text" });
recipeSchema.index({ isPublic: 1, createdAt: -1 });

const Recipe = mongoose.model("Recipe", recipeSchema);
export default Recipe;
