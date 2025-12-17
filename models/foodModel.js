import mongoose from "mongoose";

// Tạo schema trực tiếp trong controller
const foodSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true }
});

// Tạo model (nếu đã tồn tại thì dùng lại)
const foodModel = mongoose.models.food || mongoose.model("food", foodSchema);

// Thêm món ăn
export const addFood = async (req, res) => {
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
};

// Lấy tất cả món ăn
export const getFoods = async (req, res) => {
  try {
    const foods = await foodModel.find();
    res.status(200).json(foods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
