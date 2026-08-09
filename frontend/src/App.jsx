import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ChakraProvider } from '@chakra-ui/react';
import { ChatProvider } from './context/ChatProvider';
import HomePage from './pages/HomePage';
import PostPage from './pages/PostPage';
import PostDetailsPage from './pages/PostDetailsPage';
import CreatePostPage from './pages/CreatePostPage';

function App() {
  return (
    <ChakraProvider>
      <ChatProvider>
        <Router>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/posts" element={<PostPage />} />
            <Route path="/post/:id" element={<PostDetailsPage />} />
            <Route path="/create-post" element={<CreatePostPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </ChatProvider>
    </ChakraProvider>
  );
}

export default App;
