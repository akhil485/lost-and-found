import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Avatar,
  Input,
  InputGroup,
  InputRightElement,
  Button,
  Flex,
  Divider,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  useToast,
  Spinner
} from '@chakra-ui/react';
import { MoreVertical, Send, Edit2, Trash2, Check, X, MessageSquare } from 'lucide-react';
import { ChatContext } from '../../context/ChatProvider';

const PostComments = ({ postId }) => {
  const toast = useToast();
  const { user, token } = useContext(ChatContext);

  const [commentList, setCommentList] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  // Helper to format commenter avatar URL
  const getAvatarUrl = (userAvatar, userName) => {
    if (!userAvatar) {
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(userName || 'U')}&background=0066ff&color=fff`;
    }
    let avatarPath = String(userAvatar).replace(/\\/g, '/');
    if (avatarPath.startsWith('http')) return avatarPath;
    if (!avatarPath.startsWith('/')) avatarPath = '/' + avatarPath;
    return `http://localhost:5000${avatarPath}`;
  };

  // Format date display
  const formatDate = (dateStr) => {
    if (!dateStr) return 'Just now';
    const date = new Date(dateStr);
    return isNaN(date.getTime()) ? dateStr : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Fetch comments from backend API GET /api/comments/:postId
  const fetchComments = async () => {
    if (!postId) return;
    try {
      setLoading(true);
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      const response = await axios.get(`http://localhost:5000/api/comments/${postId}`, config);

      if (response.data.success && response.data.comments) {
        setCommentList(response.data.comments);
      } else {
        setCommentList([]);
      }
    } catch (err) {
      console.error('Error fetching comments:', err);
      setCommentList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId, token]);

  // Submit New Comment
  const handlePostSubmit = async (e) => {
    if (e) e.preventDefault();
    const textToSend = newComment.trim();
    if (!textToSend || !postId) return;

    setNewComment('');

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.post(
        `http://localhost:5000/api/comments/${postId}`,
        { comment: textToSend },
        config
      );

      if (response.data.success) {
        fetchComments();
      }
    } catch (err) {
      console.error('Backend comment add error:', err);
      toast({
        title: 'Failed to post comment',
        description: err.response?.data?.message || 'Please log in to comment',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right'
      });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handlePostSubmit();
    }
  };

  // Start Inline Editing
  const startEditing = (item) => {
    setEditingId(item.id);
    setEditText(item.comment);
  };

  // Save Edit
  const saveEdit = async (id) => {
    if (!editText.trim()) return;
    const updatedText = editText.trim();

    setCommentList(commentList.map(c => (c.id === id ? { ...c, comment: updatedText } : c)));
    setEditingId(null);

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.put(`http://localhost:5000/api/comments/${id}`, { comment: updatedText }, config);
      toast({
        title: 'Comment Updated',
        status: 'success',
        duration: 2000,
        isClosable: true,
        position: 'top-right'
      });
      fetchComments();
    } catch (err) {
      console.error('Backend comment update error:', err);
    }
  };

  // Delete Comment
  const handleDeleteComment = async (id) => {
    setCommentList(commentList.filter(c => c.id !== id));

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`http://localhost:5000/api/comments/${id}`, config);
      toast({
        title: 'Comment Deleted',
        status: 'info',
        duration: 2000,
        isClosable: true,
        position: 'top-right'
      });
      fetchComments();
    } catch (err) {
      console.error('Backend comment delete error:', err);
    }
  };

  // Helper to check if a comment belongs to the currently logged in user
  const isCommentOwner = (item) => {
    if (!user) return false;
    if (item.user_id && item.user_id === user.id) return true;
    if (item.user_name && item.user_name === user.full_name) return true;
    return false;
  };

  return (
    <Box
      bg="white"
      borderRadius="2xl"
      p={{ base: 4, md: 6 }}
      border="1px solid"
      borderColor="gray.100"
      shadow="xs"
      h="fit-content"
      w="100%"
    >
      <VStack align="stretch" gap={5}>

        {/* Clean Header */}
        <Flex justify="space-between" align="center">
          <Heading size="sm" color="gray.900" fontWeight="700">
            Comments ({commentList.length})
          </Heading>
        </Flex>

        <Divider borderColor="gray.100" />

        {/* Comments Feed List */}
        {loading ? (
          <Flex justify="center" py={6}>
            <Spinner size="md" color="#0066ff" />
          </Flex>
        ) : commentList.length === 0 ? (
          <VStack py={6} gap={2} textAlign="center">
            <MessageSquare size={28} color="#a0aec0" />
            <Text fontSize="xs" color="gray.500">
              No comments yet. Be the first to comment!
            </Text>
          </VStack>
        ) : (
          <VStack align="stretch" gap={4.5} maxH="550px" overflowY="auto" pr={1}>
            {commentList.map((item) => {
              const isOwner = isCommentOwner(item);
              const isEditingThis = editingId === item.id;

              return (
                <VStack key={item.id} align="stretch" gap={2} pb={3} borderBottom="1px solid" borderColor="gray.50">

                  {/* Commenter Avatar, Name, Timestamp & Edit/Delete Menu */}
                  <Flex justify="space-between" align="center">
                    <HStack gap={2.5}>
                      <Avatar size="sm" name={item.user_name} src={getAvatarUrl(item.user_avatar, item.user_name)} />
                      <Box>
                        <HStack gap={2}>
                          <Text fontSize="xs" fontWeight="700" color="gray.900">
                            {item.user_name}
                          </Text>
                          {isOwner && (
                            <Text fontSize="10px" color="#0066ff" fontWeight="600" bg="blue.50" px={1.5} borderRadius="sm">
                              You
                            </Text>
                          )}
                        </HStack>
                        <Text fontSize="10px" color="gray.400">
                          {formatDate(item.created_at)}
                        </Text>
                      </Box>
                    </HStack>

                    {/* 3-Dots Action Menu for Logged In User's Comments */}
                    {isOwner && (
                      <Menu>
                        <MenuButton
                          as={IconButton}
                          aria-label="Options"
                          icon={<MoreVertical size={14} />}
                          size="xs"
                          variant="ghost"
                          color="gray.500"
                          _hover={{ bg: 'gray.100', color: 'gray.900' }}
                        />
                        <MenuList minW="130px" border="1px solid" borderColor="gray.100" shadow="md">
                          <MenuItem icon={<Edit2 size={13} />} fontSize="xs" onClick={() => startEditing(item)}>
                            Edit Comment
                          </MenuItem>
                          <MenuItem icon={<Trash2 size={13} />} fontSize="xs" color="red.500" onClick={() => handleDeleteComment(item.id)}>
                            Delete
                          </MenuItem>
                        </MenuList>
                      </Menu>
                    )}
                  </Flex>

                  {/* Comment Text or Inline Edit Form */}
                  {isEditingThis ? (
                    <HStack gap={2} pl="42px" pt={1}>
                      <Input
                        size="sm"
                        fontSize="xs"
                        borderRadius="md"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        _focus={{ borderColor: '#0066ff' }}
                      />
                      <IconButton
                        aria-label="Save"
                        icon={<Check size={14} />}
                        size="sm"
                        colorScheme="blue"
                        bg="#0066ff"
                        onClick={() => saveEdit(item.id)}
                      />
                      <IconButton
                        aria-label="Cancel"
                        icon={<X size={14} />}
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingId(null)}
                      />
                    </HStack>
                  ) : (
                    <Text fontSize="xs" color="gray.700" pl="42px" lineHeight="1.5">
                      {item.comment}
                    </Text>
                  )}

                </VStack>
              );
            })}
          </VStack>
        )}

        {/* Add Comment Chat Input Box */}
        <Box pt={2} borderTop="1px solid" borderColor="gray.100">
          <Text fontSize="xs" fontWeight="700" color="gray.800" mb={2}>
            Add a comment
          </Text>

          <form onSubmit={handlePostSubmit}>
            <InputGroup size="md">
              <Input
                placeholder="Write a comment... (Press Enter to send)"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyDown={handleKeyDown}
                fontSize="xs"
                borderRadius="xl"
                pr="2.8rem"
                borderColor="gray.200"
                _focus={{ borderColor: '#0066ff', boxShadow: '0 0 0 3px rgba(0, 102, 255, 0.12)' }}
              />
              <InputRightElement pr={1}>
                <IconButton
                  type="submit"
                  aria-label="Send Comment"
                  icon={<Send size={15} />}
                  size="xs"
                  bg="#0066ff"
                  color="white"
                  _hover={{ bg: '#0052cc' }}
                  borderRadius="lg"
                  isDisabled={!newComment.trim()}
                />
              </InputRightElement>
            </InputGroup>
          </form>
        </Box>

      </VStack>
    </Box>
  );
};

export default PostComments;
