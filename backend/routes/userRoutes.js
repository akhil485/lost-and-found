import express from "express";
import {
  registerUser,
  loginUser,
  getUserProfile,
  getGoogleAuthConfig,
  googleLoginUser
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadSingle } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// @route   POST /api/user/register
// @desc    Register a new user with optional Cloudinary profile image upload (Public)
router.post("/register", uploadSingle, registerUser);

// @route   POST /api/user/login
// @desc    User login (Public)
router.post("/login", loginUser);

// @route   GET /api/user/google-config
// @desc    Get public Google OAuth Client ID (Public)
router.get("/google-config", getGoogleAuthConfig);

// @route   POST /api/user/google
// @desc    Authenticate or register user with Google OAuth (Public)
router.post("/google", googleLoginUser);

// @route   GET /api/user/me
// @desc    Get current user profile (Private)
router.get("/me", protect, getUserProfile);

export default router;
