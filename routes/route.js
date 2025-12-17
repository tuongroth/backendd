import express from "express";
import mongoose from "mongoose";

const foodRouter = express.Router();

// ===============================
// Schema + Model trực tiếp
// ===============================
const foodSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true }
});

// Tránh duplicate model khi Nodemon reload
const foodModel = mongoose.models.food || mongoose.model("food", foodSchema);

// ===============================
// Routes
// ===============================

// Thêm món ăn
foodRouter.post("/add", async (req, res) => {
  try {
    const { name, description, price, category } = req.body;

    if (!name || !description || !price || !category) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const food = new foodModel({
      name,
      description,
      price,
      category
    });

    await food.save();
    res.status(201).json({ message: "Food added successfully", food });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Lấy tất cả món ăn
foodRouter.get("/", async (req, res) => {
  try {
    const foods = await foodModel.find();
    res.status(200).json(foods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default foodRouter;
