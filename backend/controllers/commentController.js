import asyncHandler from 'express-async-handler';
import pool from '../config/db.js';


export const addComment = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { comment } = req.body;

  // 1. Input Validation
  if (!comment || !comment.trim()) {
    res.status(400);
    throw new Error('Comment text cannot be empty');
  }

  // 2. Check if the post exists
  const postCheck = await pool.query('SELECT id FROM posts WHERE id = $1', [postId]);
  if (postCheck.rows.length === 0) {
    res.status(404);
    throw new Error('Post not found');
  }

  // 3. Insert Comment into PostgreSQL
  const insertQuery = `
    INSERT INTO comments (post_id, user_id, comment)
    VALUES ($1, $2, $3)
    RETURNING *
  `;
  const result = await pool.query(insertQuery, [postId, req.user.id, comment.trim()]);
  const newComment = result.rows[0];

  // 4. Attach user details for immediate display on frontend
  res.status(201).json({
    success: true,
    message: 'Comment added successfully',
    comment: {
      ...newComment,
      user_name: req.user.full_name,
      user_avatar: req.user.profile_image
    }
  });
});


export const getPostComments = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  // 1. Check if the post exists
  const postCheck = await pool.query('SELECT id FROM posts WHERE id = $1', [postId]);
  if (postCheck.rows.length === 0) {
    res.status(404);
    throw new Error('Post not found');
  }

  // 2. Fetch comments joined with user details
  const queryText = `
    SELECT comments.*, 
           users.full_name AS user_name, 
           users.profile_image AS user_avatar
    FROM comments
    JOIN users ON comments.user_id = users.id
    WHERE comments.post_id = $1
    ORDER BY comments.created_at ASC
  `;

  const result = await pool.query(queryText, [postId]);

  res.status(200).json({
    success: true,
    count: result.rows.length,
    comments: result.rows
  });
});


export const updateComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { comment } = req.body;

  if (!comment || !comment.trim()) {
    res.status(400);
    throw new Error('Comment text cannot be empty');
  }

  // 1. Check if comment exists
  const commentCheck = await pool.query('SELECT * FROM comments WHERE id = $1', [id]);
  if (commentCheck.rows.length === 0) {
    res.status(404);
    throw new Error('Comment not found');
  }

  const existingComment = commentCheck.rows[0];

  // 2. Check if logged-in user is the comment author
  if (existingComment.user_id !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized to edit this comment');
  }

  // 3. Update comment in PostgreSQL
  const updateQuery = `
    UPDATE comments
    SET comment = $1, updated_at = CURRENT_TIMESTAMP
    WHERE id = $2
    RETURNING *
  `;

  const result = await pool.query(updateQuery, [comment.trim(), id]);

  res.status(200).json({
    success: true,
    message: 'Comment updated successfully',
    comment: {
      ...result.rows[0],
      user_name: req.user.full_name,
      user_avatar: req.user.profile_image
    }
  });
});


export const deleteComment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // 1. Check if comment exists
  const commentCheck = await pool.query('SELECT * FROM comments WHERE id = $1', [id]);
  if (commentCheck.rows.length === 0) {
    res.status(404);
    throw new Error('Comment not found');
  }

  const existingComment = commentCheck.rows[0];

  // 2. Check if logged-in user is the comment author
  if (existingComment.user_id !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized to delete this comment');
  }

  // 3. Delete comment from PostgreSQL
  await pool.query('DELETE FROM comments WHERE id = $1', [id]);

  res.status(200).json({
    success: true,
    message: 'Comment deleted successfully'
  });
});
