import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { signup } from '../controllers/userController.js';
import User from '../models/users.js';
import { forgotPassword, resetPassword } from "../controllers/userController.js";

dotenv.config();
const router = Router();
router.post('/signup', signup);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

router.post('/login', async (req, res) => {
  try {
    const Email = req.body.Email.toLowerCase();
    const Password = req.body.Password;

    const user = await User.findOne({ Email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const isMatch = await bcrypt.compare(Password, user.Password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    // 🔑 IMPORTANT: ensure role exists
    if (!user.role) {
      user.role = "user";
      await user.save();
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.Name,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});


router.get('/', async (req, res) => {
  try {
    const users = await User.find({}, 'Name Email role createdAt').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching users" });
  }
});

export default router;
