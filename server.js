// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import validator from "validator";
import jwt from "jsonwebtoken";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/food-delivery";
const JWT_SECRET = process.env.JWT_SECRET || "random#secret";

// ================= Middleware =================
app.use(cors());
app.use(express.json());

// ================= MongoDB ====================
mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error(err));

// ================= Models =====================

// FOOD
const foodSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  category: String,
});
const Food = mongoose.model("Food", foodSchema);

// USER
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  cartData: { type: Object, default: {}, minimize: false },
});
const User = mongoose.model("User", userSchema);

// ================= Auth Middleware =============
const authMiddleware = async (req, res, next) => {
  const token = req.headers.token;
  if (!token) return res.status(401).json({ success: false });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ success: false });
  }
};

// ================= Routes ======================

// Test
app.get("/", (_, res) => res.send("API Working"));

// ---------- FOOD ----------
app.post("/api/food/add", async (req, res) => {
  const food = new Food(req.body);
  await food.save();
  res.json({ success: true, food });
});

app.get("/api/food", async (req, res) => {
  const foods = await Food.find();
  res.json(foods);
});

// ---------- AUTH ----------
app.post("/api/users/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!validator.isEmail(email)) return res.json({ success: false });
  const hash = await bcrypt.hash(password, 10);

  const user = new User({ name, email, password: hash });
  await user.save();

  res.json({ success: true });
});

app.post("/api/users/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.json({ success: false });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.json({ success: false });

  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" });
  res.json({ success: true, token, user });
});

// ---------- CART ----------
// Get current user's cart
app.post("/api/cart/get", authMiddleware, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.json({ success: false, cartData: {} });

  res.json({ success: true, cartData: user.cartData });
});

// add
app.post("/api/cart/add", authMiddleware, async (req, res) => {
  const { itemId, quantity = 1 } = req.body; // quantity từ frontend
  const user = await User.findById(req.userId);

  // Nếu item đã có trong cart thì cộng dồn, nếu chưa thì gán
  user.cartData[itemId] = (user.cartData[itemId] || 0) + quantity;

  await user.save();

  res.json({ success: true, cartData: user.cartData });
});

// remove
app.post("/api/cart/remove", authMiddleware, async (req, res) => {
  const { itemId, quantity = 1 } = req.body;
  const user = await User.findById(req.userId);

  if (user.cartData[itemId]) {
    user.cartData[itemId] -= quantity;
    if (user.cartData[itemId] <= 0) delete user.cartData[itemId];
  }

  await user.save();
  res.json({ success: true, cartData: user.cartData });
});


// ================= Start =======================
app.listen(port, () =>
  console.log(`Server running http://localhost:${port}`)
);
