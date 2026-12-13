# 📑 Frontend Architecture & File Guide

This document is a pure, file-by-file guide for all frontend files in `frontend/src/`. It explains **what each file does**, **what request it sends**, **what response it receives**, and **what result it produces** in logical sequential order.

---

## 📁 Directory Order Overview

```
frontend/src/
├── main.jsx
├── App.jsx
├── context/
│   └── ChatProvider.jsx
├── pages/
│   ├── HomePage.jsx
│   ├── PostPage.jsx
│   ├── CreatePostPage.jsx
│   └── PostDetailsPage.jsx
└── components/
    ├── Navbar.jsx
    ├── PostCard.jsx
    ├── Authentication/
    │   ├── Login.jsx
    │   └── Signup.jsx
    ├── PostDetails/
    │   ├── CreatePost.jsx
    │   ├── PostDetailsContent.jsx
    │   └── PostComments.jsx
    └── UserDetails/
        ├── UserProfile.jsx
        └── MyPostsModal.jsx
```

---

## 📄 File-by-File Specifications

### 1. [src/main.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/main.jsx)
- **What this file does**: Entry point of the React application that mounts the React app onto the HTML `#root` element using Vite.
- **Request Sent**: None.
- **Response Received**: None.
- **Result Produced**: Renders `<App />` component into the DOM.

---

### 2. [src/App.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/App.jsx)
- **What this file does**: Main application shell configuring Chakra UI theme provider, global `ChatProvider` state context, and React Router navigation routes.
- **Request Sent**: None.
- **Response Received**: None.
- **Result Produced**: Routes user to matching page:
  - `/` → `<HomePage />`
  - `/posts` → `<PostPage />`
  - `/post/:id` → `<PostDetailsPage />`
  - `/create-post` → `<CreatePostPage />`

---

### 3. [src/context/ChatProvider.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/context/ChatProvider.jsx)
- **What this file does**: Central state store managing `user` profile data and JWT `token` in React state and `localStorage`. Supplies `setUser`, `setToken`, and `logout()` globally.
- **Request Sent**: None (zero Axios calls).
- **Response Received**: None.
- **Result Produced**: Supplies authentication state to all components; `logout()` clears session and removes items from `localStorage`.

---

### 4. [src/pages/HomePage.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/pages/HomePage.jsx)
- **What this file does**: Main landing page rendered at route `/`. Displays top `<Navbar />` and a centered authentication card with switchable tabs for `<Login />` and `<Signup />`.
- **Request Sent**: None directly.
- **Response Received**: None.
- **Result Produced**: Displays welcome title *"Welcome to Lost & Found"* and renders auth tab forms.

---

### 5. [src/components/Authentication/Login.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/components/Authentication/Login.jsx)
- **What this file does**: Renders login form for email and password authentication.
- **Request Sent**:
  - **URL**: `POST http://localhost:5000/api/user/login`
  - **Body**: `{ email, password }`
- **Response Received**:
  - **Success (`200 OK`)**: `{ success: true, token: "JWT...", user: { id, full_name, email, profile_image } }`
  - **Failure (`400/401`)**: `{ success: false, message: "Invalid email or password" }`
- **Result Produced**: On success, updates `ChatProvider` state (`setUser`, `setToken`), saves session to `localStorage`, shows green toast, and navigates to `/posts`. On failure, displays error alert.

---

### 6. [src/components/Authentication/Signup.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/components/Authentication/Signup.jsx)
- **What this file does**: Renders registration form for user full name, email, password, mobile number, and avatar photo file upload.
- **Request Sent**:
  - **URL**: `POST http://localhost:5000/api/user/register`
  - **Headers**: `'Content-Type': 'multipart/form-data'`
  - **Body (`FormData`)**: `full_name`, `email`, `password`, `phone_number`, `profile_image` (File)
- **Response Received**:
  - **Success (`201 Created`)**: `{ success: true, token: "JWT...", user: { id, full_name, email, profile_image } }`
  - **Failure (`400`)**: `{ success: false, message: "User with this email already exists" }`
- **Result Produced**: On success, updates `ChatProvider` state, saves session to `localStorage`, shows toast, and navigates to `/posts`. On failure, displays error alert.

---

### 7. [src/components/Navbar.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/components/Navbar.jsx)
- **What this file does**: Top navigation header bar displayed across all pages. Renders App logo, static title *"Lost & Found"*, Notification Bell 🔔 icon, and user profile avatar with dropdown menu.
- **Request Sent**: None.
- **Response Received**: None.
- **Result Produced**:
  - Clicking **`My Profile`** → Opens `<UserProfile />` modal.
  - Clicking **`My Posts`** → Opens `<MyPostsModal />` dialog.
  - Clicking **`Logout`** → Calls `logout()` and redirects to `/`.

---

### 8. [src/pages/PostPage.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/pages/PostPage.jsx)
- **What this file does**: Main Lost & Found feed page. Displays 98% full-width layout, category filter pills (`ALL`, `LOST`, `FOUND`), real-time search bar, symmetrical grid of `<PostCard />` components, pagination, and `+ Report Lost / Found Item` CTA button.
- **Pagination Logic**:
  - Sets `ITEMS_PER_PAGE = 8`.
  - Calculates `totalPages = Math.ceil(posts / 8)`.
  - Controls (`Page 1 of X` with Next `>` and Previous `<` arrows) stay hidden when posts count is ≤ 8.
  - When total posts exceed 8 (`> 8`), pagination controls automatically appear at the bottom of the feed.
- **Request Sent**:
  - **URL**: `GET http://localhost:5000/api/posts`
  - **Headers**: `Authorization: Bearer <token>`
- **Response Received**:
  - `{ success: true, count: 6, posts: [ { id, title, description, post_type, category, item_name, item_color, location, incident_date, lost_time, image_url, status, owner_name, owner_avatar } ] }`
- **Result Produced**: Renders grid of post cards matching search and filter selections; clicking CTA navigates to `/create-post`.

---

### 9. [src/components/PostCard.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/components/PostCard.jsx)
- **What this file does**: Reusable card component rendering an individual post item (`370px maxW`, `400px minH`). Displays top-left status badge (`LOST`/`FOUND`), top-right status text (`OPEN`), cover photo, location, incident date, owner profile avatar & name, `💬 Comments` icon, and `View Details ➔` link.
- **Request Sent**: None.
- **Response Received**: None.
- **Result Produced**: Resolves single or JSON array image URLs; clicking card or `View Details ➔` link navigates to `/post/:id`.

---

### 10. [src/pages/CreatePostPage.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/pages/CreatePostPage.jsx)
- **What this file does**: Full page container hosted at `/create-post`. Displays `<Navbar />`, `← Back to posts` navigation link, heading **`Create a Post`**, subtitle, and renders `<CreatePost />`.
- **Request Sent**: None.
- **Response Received**: None.
- **Result Produced**: Hosts the post creation page.

---

### 11. [src/components/PostDetails/CreatePost.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/components/PostDetails/CreatePost.jsx)
- **What this file does**: Post creation form. Inputs: Post Type toggle (`Lost`/`Found`), Category, Item Name, Title (100 char limit), Description (500 char limit), Location pin, Incident Date (max restricted to today/past), Lost Time, Item Color, Fixed `OPEN` status, Multi-photo upload dropzone (up to 5 images), safe `FileReader` previews, and right-side **Tips for a good post** card.
- **Request Sent**:
  - **URL**: `POST http://localhost:5000/api/posts`
  - **Headers**: `Authorization: Bearer <token>`, `'Content-Type': 'multipart/form-data'`
  - **Body (`FormData`)**: `title`, `description`, `post_type`, `category`, `item_name`, `location`, `incident_date`, `lost_time`, `item_color`, `status="OPEN"`, `image` (Files)
- **Response Received**:
  - `{ success: true, message: "Post created successfully", post: { id, title, ... } }`
- **Result Produced**: On success, displays Chakra Toast **`Post Created Successfully!`** and navigates to `/posts`.

---

### 12. [src/pages/PostDetailsPage.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/pages/PostDetailsPage.jsx)
- **What this file does**: Detailed post page container hosted at `/post/:id`. Fetches single post data and renders `<Navbar />`, `← Back to all posts` link, `<PostDetailsContent />`, and `<PostComments />` sidebar (with responsive collapse on small screens).
- **Request Sent**:
  - **URL**: `GET http://localhost:5000/api/posts/:id`
  - **Headers**: `Authorization: Bearer <token>`
- **Response Received**:
  - `{ success: true, post: { id, title, description, post_type, category, item_name, item_color, location, incident_date, lost_time, image_url, status, owner_name, owner_email, owner_phone, owner_avatar } }`
- **Result Produced**: Supplies post details data to child components.

---

### 13. [src/components/PostDetails/PostDetailsContent.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/components/PostDetails/PostDetailsContent.jsx)
- **What this file does**: Renders detailed post view including cover photo, multi-photo thumbnail selector row, status badge, category, title, metadata (`📍 Location`, `📅 Date`), description, key-value **Details Section Grid** (**Item Name**, **Category**, **Item Color**, **Lost Time**), Posted By user card, and bottom action banner.
- **Request Sent**: None.
- **Response Received**: None.
- **Result Produced**: Displays item information; clicking **`View Profile`** under Posted By card triggers `<UserProfile />` modal for poster.

---

### 14. [src/components/PostDetails/PostComments.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/components/PostDetails/PostComments.jsx)
- **What this file does**: Interactive comments sidebar. Fetches comments for post, renders chat-style single-line input box with inline **Send icon button** and **Enter key submission**, and 3-dots `⋮` menu for owned comments with inline **Edit Comment** and **Delete** actions.
- **Request Sent**:
  - **Fetch**: `GET http://localhost:5000/api/comments/:postId`
  - **Add Comment**: `POST http://localhost:5000/api/comments/:postId`, Body: `{ comment }`
  - **Edit Comment**: `PUT http://localhost:5000/api/comments/:id`, Body: `{ comment }`
  - **Delete Comment**: `DELETE http://localhost:5000/api/comments/:id`
- **Response Received**:
  - **Fetch**: `{ success: true, count: 4, comments: [ { id, comment, user_id, user_name, user_avatar, created_at } ] }`
  - **Add/Edit/Delete**: `{ success: true, comment: { id, comment } }`
- **Result Produced**: Updates comments list instantly in state and syncs with backend database.

---

### 15. [src/components/UserDetails/UserProfile.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/components/UserDetails/UserProfile.jsx)
- **What this file does**: Reusable modal dialog displaying profile details in exact order: Large Circular Avatar, **User Name** (`User Name: virat`), **User Email** (`Email: viratkohli@gmail.com`), and **User Mobile** (`Mobile: +91 9876543210` if available), with blue Close button.
- **Request Sent**: None.
- **Response Received**: None.
- **Result Produced**: Invoked from `Navbar.jsx` (for logged-in user) and `PostDetailsContent.jsx` (for post owner).

---

### 16. [src/components/UserDetails/MyPostsModal.jsx](file:///Users/akhil/Downloads/Project%202/frontend/src/components/UserDetails/MyPostsModal.jsx)
- **What this file does**: Modal dialog listing all posts created by the logged-in user. Displays thumbnail image, title, post type badge, category, location, date, and status badge (`OPEN`/`RESOLVED`).
- **Request Sent**:
  - **Fetch**: `GET http://localhost:5000/api/posts` (filters `user_id === loggedInUser.id`)
  - **Toggle Status**: `PUT http://localhost:5000/api/posts/:id/status`, Body: `{ status: "RESOLVED" }` or `{ status: "OPEN" }`
  - **Delete Post**: `DELETE http://localhost:5000/api/posts/:id`
- **Response Received**:
  - **Fetch**: `{ success: true, posts: [...] }`
  - **Status Update**: `{ success: true, message: "Post status updated", post: { id, status } }`
  - **Delete**: `{ success: true, message: "Post deleted successfully" }`
- **Result Produced**: Toggles post status or deletes post from database, shows green Chakra toast, and updates user posts list in real time with auto-refresh.
