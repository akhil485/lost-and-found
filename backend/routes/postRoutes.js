import express from "express";
import {
  createPost,
  getAllPosts,
  searchPosts,
  getPostById,
  updatePostStatus,
  deletePost,
} from "../controllers/postController.js";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Create post routes (Protected - supports single & multiple image uploads)
router.post("/", protect, upload.any(), createPost);

// Read post routes (Protected)
router.get("/", protect, getAllPosts);
router.get("/search", protect, searchPosts);
router.get("/:id", protect, getPostById);

// Update post routes (Protected)
router.put("/:id", protect, updatePostStatus);
router.put("/:id/status", protect, updatePostStatus);

// Delete post route (Protected)
router.delete("/:id", protect, deletePost);

export default router;
