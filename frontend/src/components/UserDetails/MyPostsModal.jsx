import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  VStack,
  HStack,
  Text,
  Badge,
  Image,
  Box,
  Flex,
  Spinner,
  useToast
} from '@chakra-ui/react';
import { Trash2, CheckCircle, RefreshCw, FileText, MapPin, Calendar } from 'lucide-react';
import { ChatContext } from '../../context/ChatProvider';

const MyPostsModal = ({ isOpen, onClose }) => {
  const toast = useToast();
  const { user, token } = useContext(ChatContext);

  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Fetch logged in user's posts
  const fetchMyPosts = async () => {
    if (!token || !user) return;
    try {
      setLoading(true);
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.get('http://localhost:5000/api/posts', config);

      if (response.data.success && response.data.posts) {
        // Filter posts created by the logged in user
        const mine = response.data.posts.filter(
          (p) => p.user_id === user.id || p.owner_name === user.full_name || p.owner_email === user.email
        );
        setUserPosts(mine);
      }
    } catch (err) {
      console.error('Error fetching user posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchMyPosts();
    }
  }, [isOpen]);

  // Helper to format post image URL
  const getPostImageUrl = (imageUrl, isLost) => {
    if (!imageUrl) {
      return isLost
        ? 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&auto=format&fit=crop'
        : 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=300&auto=format&fit=crop';
    }

    let imgPath = imageUrl;
    if (typeof imgPath === 'string' && imgPath.startsWith('[')) {
      try {
        const parsed = JSON.parse(imgPath);
        if (Array.isArray(parsed) && parsed.length > 0) {
          imgPath = parsed[0];
        }
      } catch (e) {
        console.error('Error parsing image_url:', e);
      }
    }

    if (!imgPath) return '';
    imgPath = String(imgPath).replace(/\\/g, '/');
    if (imgPath.startsWith('http')) return imgPath;
    if (!imgPath.startsWith('/')) imgPath = '/' + imgPath;
    return `http://localhost:5000${imgPath}`;
  };

  // Toggle status between OPEN and RESOLVED & Auto-reload page for instant user visibility
  const handleToggleStatus = async (post) => {
    const newStatus = post.status?.toUpperCase() === 'RESOLVED' ? 'OPEN' : 'RESOLVED';
    try {
      setActionLoadingId(post.id);
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.put(`http://localhost:5000/api/posts/${post.id}/status`, { status: newStatus }, config);

      // Update state locally
      setUserPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, status: newStatus } : p))
      );

      toast({
        title: `Post status updated to ${newStatus}`,
        description: 'Reloading page to display update to users...',
        status: 'success',
        duration: 2000,
        isClosable: true,
        position: 'top-right'
      });

      // Auto refresh the page so updated status is visible across feed immediately
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err) {
      console.error('Error updating status:', err);
      toast({
        title: 'Failed to update status',
        description: err.response?.data?.message || 'Something went wrong',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right'
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  // Delete post & Auto-reload page for instant feed update
  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      setActionLoadingId(postId);
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`http://localhost:5000/api/posts/${postId}`, config);

      // Remove from state
      setUserPosts((prev) => prev.filter((p) => p.id !== postId));

      toast({
        title: 'Post Deleted Successfully',
        description: 'Reloading page to update posts feed...',
        status: 'success',
        duration: 2000,
        isClosable: true,
        position: 'top-right'
      });

      // Auto refresh the page so deletion is reflected on feed immediately
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err) {
      console.error('Error deleting post:', err);
      toast({
        title: 'Failed to delete post',
        description: err.response?.data?.message || 'Something went wrong',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right'
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="xl" scrollBehavior="inside">
      <ModalOverlay bg="blackAlpha.400" backdropFilter="blur(3px)" />
      <ModalContent borderRadius="2xl" p={2} bg="white" shadow="2xl" maxH="85vh">
        <ModalHeader fontSize="xl" fontWeight="800" color="gray.900" pt={4} pb={2}>
          My Posts ({userPosts.length})
        </ModalHeader>
        <ModalCloseButton top={6} right={6} color="gray.500" fontSize="sm" />

        <ModalBody py={3}>
          {loading ? (
            <Flex justify="center" align="center" py={12}>
              <Spinner size="lg" color="#0066ff" thickness="3px" />
            </Flex>
          ) : userPosts.length === 0 ? (
            <VStack py={10} gap={3} textStyle="center">
              <FileText size={40} color="#a0aec0" />
              <Text fontSize="sm" fontWeight="600" color="gray.600">
                You haven't created any posts yet.
              </Text>
              <Text fontSize="xs" color="gray.400">
                Report a lost or found item to see it listed here.
              </Text>
            </VStack>
          ) : (
            <VStack align="stretch" gap={4}>
              {userPosts.map((post) => {
                const isLost = post.post_type?.toUpperCase() === 'LOST';
                const isResolved = post.status?.toUpperCase() === 'RESOLVED';

                return (
                  <Box
                    key={post.id}
                    p={4}
                    bg="gray.50"
                    borderRadius="xl"
                    border="1px solid"
                    borderColor="gray.200"
                    transition="all 0.2s ease"
                    _hover={{ borderColor: 'blue.200', bg: 'blue.50' }}
                  >
                    <Flex gap={4} align="flex-start" flexWrap={{ base: 'wrap', sm: 'nowrap' }}>
                      {/* Image Thumbnail */}
                      <Box w="90px" h="80px" borderRadius="lg" overflow="hidden" bg="gray.200" flexShrink={0}>
                        <Image
                          src={getPostImageUrl(post.image_url, isLost)}
                          alt={post.title}
                          w="100%"
                          h="100%"
                          objectFit="cover"
                        />
                      </Box>

                      {/* Post Info */}
                      <VStack align="stretch" gap={1.5} flex="1">
                        <Flex justify="space-between" align="center">
                          <HStack gap={2}>
                            <Badge
                              bg={isLost ? 'red.100' : 'green.100'}
                              color={isLost ? 'red.700' : 'green.700'}
                              fontSize="10px"
                              fontWeight="700"
                              px={2}
                              py={0.5}
                              borderRadius="md"
                            >
                              {isLost ? 'LOST' : 'FOUND'}
                            </Badge>
                            <Text fontSize="xs" color="gray.500">
                              {post.category}
                            </Text>
                          </HStack>

                          <Badge
                            bg={isResolved ? 'green.500' : 'blue.500'}
                            color="white"
                            fontSize="10px"
                            fontWeight="700"
                            px={2}
                            py={0.5}
                            borderRadius="md"
                          >
                            {post.status || 'OPEN'}
                          </Badge>
                        </Flex>

                        <Text fontSize="sm" fontWeight="700" color="gray.900" noOfLines={1}>
                          {post.title}
                        </Text>

                        <HStack fontSize="11px" color="gray.500" gap={3}>
                          <HStack gap={1}>
                            <MapPin size={12} color="#718096" />
                            <Text noOfLines={1}>{post.location}</Text>
                          </HStack>
                          <HStack gap={1}>
                            <Calendar size={12} color="#718096" />
                            <Text>{post.incident_date}</Text>
                          </HStack>
                        </HStack>

                        {/* Action Buttons Row */}
                        <HStack gap={2} pt={2} justify="flex-end">
                          {/* Toggle Status Button */}
                          <Button
                            size="xs"
                            variant="outline"
                            borderColor={isResolved ? 'blue.400' : 'green.500'}
                            color={isResolved ? 'blue.600' : 'green.600'}
                            _hover={{ bg: isResolved ? 'blue.50' : 'green.50' }}
                            isLoading={actionLoadingId === post.id}
                            onClick={() => handleToggleStatus(post)}
                          >
                            {isResolved ? (
                              <>
                                <RefreshCw size={12} style={{ marginRight: '4px' }} /> Mark as OPEN
                              </>
                            ) : (
                              <>
                                <CheckCircle size={12} style={{ marginRight: '4px' }} /> Mark as RESOLVED
                              </>
                            )}
                          </Button>

                          {/* Delete Button */}
                          <Button
                            size="xs"
                            colorScheme="red"
                            variant="outline"
                            isLoading={actionLoadingId === post.id}
                            onClick={() => handleDeletePost(post.id)}
                          >
                            <Trash2 size={12} style={{ marginRight: '4px' }} /> Delete
                          </Button>
                        </HStack>
                      </VStack>
                    </Flex>
                  </Box>
                );
              })}
            </VStack>
          )}
        </ModalBody>

        <ModalFooter pt={2}>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default MyPostsModal;
