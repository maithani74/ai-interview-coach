// routes/auth.js
import express from "express";
import User from "../models/User.js";
import bcrypt from "bcrypt";

const router = express.Router();

// SIGNUP
router.post("/signup", async (req, res) => {
  const { email, password } = req.body;

  try {
    let user = await User.findOne({ email });

    // If user exists → simply return message
    if (user) {
      return res.json({
        message: "User already exists, you can log in",
        user: { email: user.email },
      });
    }

    // Create new user
    user = new User({ email, password });
    await user.save();

    return res.json({
      message: "Signup successful",
      user: { email: user.email },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid credentials" });

    res.json({ message: "Login successful" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
