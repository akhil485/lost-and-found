import React, { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  VStack,
  HStack,
  Heading,
  Text
} from '@chakra-ui/react';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import CreatePost from '../components/PostDetails/CreatePost';
import { ChatContext } from '../context/ChatProvider';

const CreatePostPage = () => {
  const navigate = useNavigate();
  const { user, token } = useContext(ChatContext);

  // Route Guard: Redirect logged-out users back to HomePage '/'
  useEffect(() => {
    if (!token && !user) {
      navigate('/', { replace: true });
    }
  }, [token, user, navigate]);

  return (
    <Box minH="100vh" bg="#f8fafc">
      {/* Top Header Navbar */}
      <Navbar />

      {/* Main Full-Width Container */}
      <Container maxW="98%" w="100%" px={{ base: 4, md: 8, lg: 10 }} py={6}>
        <VStack gap={6} align="stretch" w="100%">

          {/* Back to posts navigation link */}
          <HStack
            gap={2}
            color="#0066ff"
            cursor="pointer"
            fontWeight="600"
            fontSize="sm"
            w="fit-content"
            onClick={() => navigate('/posts')}
            _hover={{ textDecoration: 'underline' }}
          >
            <ArrowLeft size={16} />
            <Text>Back to posts</Text>
          </HStack>

          {/* Page Heading & Subtitle */}
          <Box>
            <Heading size="lg" color="gray.900" fontWeight="800" letterSpacing="-0.5px">
              Create a Post
            </Heading>
            <Text fontSize="sm" color="gray.500" mt={1}>
              Provide accurate details about the lost or found item to help others.
            </Text>
          </Box>

          {/* Create Post Form & Tips Section */}
          <CreatePost />

        </VStack>
      </Container>
    </Box>
  );
};

export default CreatePostPage;
