# 📄 Frontend Architecture Summary 2 (Supplemental Guide)

This document provides a supplemental architectural guide covering the auto-refresh mechanism for post updates, real database comments integration, and logged-out user security route guards.

---

## 1. Real Database Comments Integration & Demo Removal ([src/components/PostDetails/PostComments.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/components/PostDetails/PostComments.jsx))

### 🎯 Overview
- **Removed Demo Comments**: Hardcoded fallback `DEMO_COMMENTS` array has been completely removed.
- **Real-Time Backend Comments**: Comments are fetched directly from the database via `GET /api/comments/:postId`.
- **Empty State**: Displays *"No comments yet. Be the first to comment!"* when a post has 0 comments.
- **Comment Creation**: Submitting a comment sends `POST /api/comments/:postId` and refreshes comments automatically.
- **Ownership Check**: `isCommentOwner(item)` checks if `item.user_id === user.id` or `item.user_name === user.full_name`, displaying a blue **`You`** badge and the 3-dots `⋮` Edit/Delete menu for owned comments.

---

## 2. Logged-Out Security Route Guards ([src/pages/](file:///Users/akhil/Downloads/Project%202/frontend/src/pages/))

### 🎯 Overview
- **Enforced Security**: If a logged-out user attempts to directly access protected routes (`/posts`, `/post/:id`, or `/create-post`), they are automatically redirected back to the landing page `/` (`HomePage`).
- **Files Protected**:
  - **[PostPage.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/pages/PostPage.jsx)**: Validates `(!token && !user)` and redirects to `/`.
  - **[PostDetailsPage.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/pages/PostDetailsPage.jsx)**: Validates session and redirects to `/`.
  - **[CreatePostPage.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/pages/CreatePostPage.jsx)**: Validates session and redirects to `/`.

---

## 3. Automatic Feed Reload on Status Update & Deletion ([src/components/UserDetails/MyPostsModal.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/components/UserDetails/MyPostsModal.jsx))

### 🎯 Overview
- When a user updates a post's status (marking as **`RESOLVED`** or **`OPEN`**) or deletes a post inside **My Posts**:
  - `PUT /api/posts/:id/status` or `DELETE /api/posts/:id` is executed.
  - A Chakra Toast notification appears: *"Reloading page to display update..."*
  - `window.location.reload()` is executed after 1 second to refresh the posts feed grid automatically.

---

## 🔄 Updated Execution & Security Flow

```
[ Logged-Out User Accesses /posts or /post/:id ] ---> [ Route Guard Triggered ]
                                                                 |
                                                                 v
                                                [ Redirected to '/' HomePage ]

[ Logged-In User Comments ] ---> [ POST /api/comments/:postId ] 
                                          |
                                          v
                         [ Fetches & Displays Real DB Comments ]
```
