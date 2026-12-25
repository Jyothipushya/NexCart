
import { User } from "../models/User.js";
import TryCatch from "../utils/TryCatch.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { _id: user._id },
    process.env.JWT_SEC,
    { expiresIn: "15d" }
  );
};

// Register new user
export const registerUser = TryCatch(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: "Password must be at least 8 characters",
    });
  }

  const existingUser = await User.findOne({
    email: email.toLowerCase().trim(),
  });

  if (existingUser) {
    return res.status(409).json({
      message: "Account already exists. Please login.",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    email: email.toLowerCase().trim(),
    password: hashedPassword,
  });

  const token = generateToken(user);

  res.status(201).json({
    message: "Account created successfully",
    token,
    user: {
      _id: user._id,
      email: user.email,
      role: user.role,
    },
  });
});

// Login existing user
export const loginUser = TryCatch(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  });

  if (!user) {
    return res.status(401).json({
      message: "Invalid email or password",
    });
  }

  const isPasswordCorrect = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordCorrect) {
    return res.status(401).json({
      message: "Invalid email or password",
    });
  }

  const token = generateToken(user);

  res.json({
    message: "Login successful",
    token,
    user: {
      _id: user._id,
      email: user.email,
      role: user.role,
    },
  });
});

// Get logged-in user profile
export const myProfile = TryCatch(async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");

  res.json(user);
});
