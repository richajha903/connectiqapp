import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Creates a login token that stays valid for 7 days
const generateToken = (userId) => jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

// POST /api/auth/signup
export const signup = async (req, res) => {
  const { name, username, email, password } = req.body;

  if (!name || !username || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  const userExists = await User.findOne({ $or: [{ email }, { username }] });
  if (userExists) return res.status(400).json({ message: "Email or username already taken" });

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ name, username, email, password: hashedPassword });

  res.status(201).json({ token: generateToken(user._id), user });
};

// POST /api/auth/login
export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  const isMatch = user && (await bcrypt.compare(password, user.password));
  if (!isMatch) return res.status(400).json({ message: "Invalid email or password" });

  res.json({ token: generateToken(user._id), user });
};

// GET /api/auth/me  -> the logged-in user (used when the app reloads)
export const getMe = (req, res) => {
  res.json(req.user);
};
