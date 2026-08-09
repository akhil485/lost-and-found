import asyncHandler from 'express-async-handler';
import pool from '../config/db.js';

export const createPost = asyncHandler(async (req, res) => {
  const { title, description, post_type, category, item_name, location, incident_date, status, lost_time, item_color } = req.body;

  // 1. Input Validation
  if (!title || !description || !post_type || !category || !item_name || !location || !incident_date) {
    res.status(400);
    throw new Error('Please provide title, description, post_type, category, item_name, location, and incident_date');
  }

  // 2. Handle Image Upload(s)
  let imageUrl = null;
  if (req.files && req.files.length > 0) {
    const imageUrls = req.files.map((file) => file.path || `/uploads/${file.filename}`);
    imageUrl = imageUrls.length === 1 ? imageUrls[0] : JSON.stringify(imageUrls);
  } else if (req.file) {
    imageUrl = req.file.path || `/uploads/${req.file.filename}`;
  }

  // 3. User ID from authenticated token
  const userId = req.user.id;
  const postStatus = status || 'OPEN';

  // 4. Insert Post into PostgreSQL including lost_time and item_color
  const insertQuery = `
    INSERT INTO posts (user_id, title, description, post_type, category, item_name, location, incident_date, image_url, status, lost_time, item_color)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    RETURNING *
  `;
  const values = [
    userId,
    title,
    description,
    post_type.toUpperCase(),
    category,
    item_name,
    location,
    incident_date,
    imageUrl,
    postStatus.toUpperCase(),
    lost_time || null,
    item_color || null
  ];

  const result = await pool.query(insertQuery, values);
  const newPost = result.rows[0];

  res.status(201).json({
    success: true,
    message: 'Post created successfully',
    post: newPost
  });
});

export const getAllPosts = asyncHandler(async (req, res) => {
  const { post_type } = req.query;

  let queryText = `
    SELECT posts.*, 
           users.full_name AS owner_name, 
           users.email AS owner_email, 
           users.phone_number AS owner_phone, 
           users.profile_image AS owner_avatar
    FROM posts
    JOIN users ON posts.user_id = users.id
  `;

  const queryParams = [];

  if (post_type) {
    queryParams.push(post_type.toUpperCase());
    queryText += ` WHERE posts.post_type = $1`;
  }

  queryText += ` ORDER BY posts.created_at DESC`;

  const result = await pool.query(queryText, queryParams);

  res.status(200).json({
    success: true,
    count: result.rows.length,
    posts: result.rows
  });
});

export const searchPosts = asyncHandler(async (req, res) => {
  const searchQuery = req.query.q || req.query.query || '';

  if (!searchQuery.trim()) {
    res.status(400);
    throw new Error('Please provide a search term');
  }

  const queryText = `
    SELECT posts.*, 
           users.full_name AS owner_name, 
           users.profile_image AS owner_avatar
    FROM posts
    JOIN users ON posts.user_id = users.id
    WHERE posts.title ILIKE $1 
       OR posts.description ILIKE $1 
       OR posts.category ILIKE $1 
       OR posts.item_name ILIKE $1
       OR posts.location ILIKE $1
    ORDER BY posts.created_at DESC
  `;

  const result = await pool.query(queryText, [`%${searchQuery}%`]);

  res.status(200).json({
    success: true,
    count: result.rows.length,
    posts: result.rows
  });
});

export const getPostById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const queryText = `
    SELECT posts.*, 
           users.full_name AS owner_name, 
           users.email AS owner_email, 
           users.phone_number AS owner_phone, 
           users.profile_image AS owner_avatar
    FROM posts
    JOIN users ON posts.user_id = users.id
    WHERE posts.id = $1
  `;

  const result = await pool.query(queryText, [id]);

  if (result.rows.length === 0) {
    res.status(404);
    throw new Error('Post not found');
  }

  res.status(200).json({
    success: true,
    post: result.rows[0]
  });
});

export const updatePostStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status || !['OPEN', 'RESOLVED', 'CLOSED', 'CLAIMED'].includes(status.toUpperCase())) {
    res.status(400);
    throw new Error('Invalid status. Must be OPEN, RESOLVED, CLAIMED, or CLOSED');
  }

  const postCheck = await pool.query('SELECT * FROM posts WHERE id = $1', [id]);

  if (postCheck.rows.length === 0) {
    res.status(404);
    throw new Error('Post not found');
  }

  if (postCheck.rows[0].user_id !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized to update status of this post');
  }

  const updateQuery = `
    UPDATE posts
    SET status = $1, updated_at = NOW()
    WHERE id = $2
    RETURNING *
  `;

  const result = await pool.query(updateQuery, [status.toUpperCase(), id]);

  res.status(200).json({
    success: true,
    message: `Post status updated to ${status.toUpperCase()}`,
    post: result.rows[0]
  });
});

export const deletePost = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const postCheck = await pool.query('SELECT * FROM posts WHERE id = $1', [id]);

  if (postCheck.rows.length === 0) {
    res.status(404);
    throw new Error('Post not found');
  }

  if (postCheck.rows[0].user_id !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized to delete this post');
  }

  await pool.query('DELETE FROM posts WHERE id = $1', [id]);

  res.status(200).json({
    success: true,
    message: 'Post deleted successfully'
  });
});
