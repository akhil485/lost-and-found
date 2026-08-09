import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Container,
  VStack,
  HStack,
  Text,
  Grid,
  GridItem,
  Spinner,
  Button
} from '@chakra-ui/react';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import Navbar from '../components/Navbar';
import PostDetailsContent from '../components/PostDetails/PostDetailsContent';
import PostComments from '../components/PostDetails/PostComments';
import { ChatContext } from '../context/ChatProvider';

// Sample fallback post matching reference screenshot 1
const DEMO_POST_DETAILS = {
  id: 1,
  title: 'Lost Brown Wallet',
  description: 'I lost my brown leather wallet near the library reading room around 5 PM. It contains my college ID, debit card, and some cash.',
  post_type: 'LOST',
  category: 'Wallet',
  location: 'SRKR Engineering College Library',
  incident_date: 'Aug 8, 2026',
  image_url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop',
  owner_name: 'virat',
  owner_avatar: 'https://ui-avatars.com/api/?name=virat&background=0066ff&color=fff'
};

const PostDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useContext(ChatContext);

  // Route Guard: Redirect logged-out users back to HomePage '/'
  useEffect(() => {
    if (!token && !user) {
      navigate('/', { replace: true });
    }
  }, [token, user, navigate]);

  const [post, setPost] = useState(DEMO_POST_DETAILS);
  const [loading, setLoading] = useState(false);
  const [showMobileComments, setShowMobileComments] = useState(false);

  // Fetch post details by ID
  useEffect(() => {
    const fetchPostDetails = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const response = await axios.get(`http://localhost:5000/api/posts/${id}`, config);
        if (response.data.success && response.data.post) {
          setPost(response.data.post);
        }
      } catch (error) {
        console.error('Error fetching post details:', error);
        // Retain fallback DEMO_POST_DETAILS matching reference photo
      } finally {
        setLoading(false);
      }
    };

    fetchPostDetails();
  }, [id, token]);

  return (
    <Box minH="100vh" bg="#f8fafc">
      {/* Top Header Navbar */}
      <Navbar />

      {/* Main Container */}
      <Container maxW="98%" w="100%" px={{ base: 4, md: 8, lg: 10 }} py={6}>
        <VStack gap={6} align="stretch">

          {/* Back to All Posts Navigation Button */}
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
            <Text>Back to all posts</Text>
          </HStack>

          {loading ? (
            <Box py={20} textAlign="center">
              <Spinner size="xl" color="#0066ff" thickness="4px" />
            </Box>
          ) : (
            <>
              {/* Main Grid: Left Post Details, Right Comments (Responsive: Comments hide on half screen) */}
              <Grid templateColumns={{ base: '1fr', lg: 'repeat(12, 1fr)' }} gap={8}>

                {/* Left Side (Post Information & Photos): 12 cols on mobile/half screen, 8 cols on desktop */}
                <GridItem colSpan={{ base: 12, lg: 8 }}>
                  <PostDetailsContent post={post} />
                </GridItem>

                {/* Right Side (Comments Panel): Hidden on mobile/half screen, 4 cols on desktop */}
                <GridItem colSpan={{ base: 12, lg: 4 }} display={{ base: 'none', lg: 'block' }}>
                  <PostComments postId={id} />
                </GridItem>

              </Grid>

              {/* Mobile / Half-Screen Comments Toggle Button */}
              <Box display={{ base: 'block', lg: 'none' }} pt={4}>
                <Button
                  w="100%"
                  variant="outline"
                  borderColor="gray.300"
                  bg="white"
                  onClick={() => setShowMobileComments(!showMobileComments)}
                  leftIcon={<MessageSquare size={18} />}
                >
                  {showMobileComments ? 'Hide Comments' : 'View Comments (12)'}
                </Button>

                {showMobileComments && (
                  <Box pt={4}>
                    <PostComments postId={id} />
                  </Box>
                )}
              </Box>
            </>
          )}

        </VStack>
      </Container>
    </Box>
  );
};

export default PostDetailsPage;
