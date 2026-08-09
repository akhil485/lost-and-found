import express from 'express';
import {
  addComment,
  getPostComments,
  updateComment,
  deleteComment,
} from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/:postId', protect, addComment);
router.get('/:postId', protect, getPostComments);
router.put('/:id', protect, updateComment);
router.delete('/:id', protect, deleteComment);

export default router;
