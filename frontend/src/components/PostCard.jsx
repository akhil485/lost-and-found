import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Image,
  VStack,
  HStack,
  Heading,
  Text,
  Badge,
  Flex,
  Avatar,
  Divider
} from '@chakra-ui/react';
import { MapPin, Calendar, MessageSquare, ArrowRight } from 'lucide-react';

const PostCard = ({ post }) => {
  const navigate = useNavigate();
  const isLost = post?.post_type?.toUpperCase() === 'LOST';

  // Format image URL (handles Cloudinary URL, JSON arrays of multiple photos, or local static upload path)
  const getPostImageUrl = () => {
    if (!post || !post.image_url) {
      return isLost
        ? 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop'
        : 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop';
    }

    let imgPath = post.image_url;

    // Check if image_url is a JSON stringified array of multiple images
    if (typeof imgPath === 'string' && imgPath.startsWith('[')) {
      try {
        const parsed = JSON.parse(imgPath);
        if (Array.isArray(parsed) && parsed.length > 0) {
          imgPath = parsed[0];
        }
      } catch (e) {
        console.error('Error parsing image_url JSON:', e);
      }
    }

    if (!imgPath) return '';

    // Normalize slashes
    imgPath = String(imgPath).replace(/\\/g, '/');

    if (imgPath.startsWith('http')) {
      return imgPath;
    }

    if (!imgPath.startsWith('/')) {
      imgPath = '/' + imgPath;
    }

    return `http://localhost:5000${imgPath}`;
  };

  // Format owner avatar URL
  const getOwnerAvatarUrl = () => {
    if (!post?.owner_avatar) {
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(post?.owner_name || 'U')}&background=0066ff&color=ffffff`;
    }
    let avatarPath = String(post.owner_avatar).replace(/\\/g, '/');
    if (avatarPath.startsWith('http')) {
      return avatarPath;
    }
    if (!avatarPath.startsWith('/')) {
      avatarPath = '/' + avatarPath;
    }
    return `http://localhost:5000${avatarPath}`;
  };

  // Format date display
  const formatDate = (dateStr) => {
    if (!dateStr) return 'Recently';
    const date = new Date(dateStr);
    return isNaN(date.getTime()) ? dateStr : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Navigate to Post Details page
  const handleCardClick = () => {
    navigate(`/post/${post.id || 1}`);
  };

  return (
    <Box
      bg="white"
      borderRadius="xl"
      overflow="hidden"
      border="1px solid"
      borderColor="gray.100"
      shadow="sm"
      _hover={{ shadow: 'md', transform: 'translateY(-3px)' }}
      transition="all 0.25s ease"
      display="flex"
      flexDirection="column"
      w="100%"
      maxW="370px"
      mx="auto"
      h="100%"
      minH="400px"
      cursor="pointer"
      onClick={handleCardClick}
    >
      {/* Symmetrical Fixed Cover Image */}
      <Box h="190px" w="100%" overflow="hidden" bg="gray.100" position="relative" flexShrink={0}>
        <Image
          src={getPostImageUrl()}
          alt={post?.title || 'Lost & Found Item'}
          w="100%"
          h="100%"
          objectFit="cover"
          transition="transform 0.3s ease"
          _hover={{ transform: 'scale(1.05)' }}
        />
      </Box>

      {/* Card Content Body */}
      <VStack p={5} align="stretch" gap={3} flex="1" justify="space-between">
        <VStack align="stretch" gap={2.5}>

          {/* Status Badge (Top-Left) & Status Text (Top-Right) */}
          <Flex justify="space-between" align="center">
            <Badge
              bg={isLost ? 'red.50' : 'green.50'}
              color={isLost ? 'red.600' : 'green.600'}
              fontSize="xs"
              fontWeight="700"
              px={3}
              py={0.5}
              borderRadius="md"
              textTransform="capitalize"
            >
              {isLost ? 'Lost' : 'Found'}
            </Badge>

            {/* Status placed in top right corner */}
            <Text fontSize="xs" fontWeight="700" color="#0066ff" textTransform="uppercase">
              {post?.status || 'OPEN'}
            </Text>
          </Flex>

          {/* Symmetrical Title */}
          <Box h="42px" display="flex" alignItems="center">
            <Heading size="sm" color="gray.900" fontWeight="700" lineHeight="1.3" noOfLines={2}>
              {post?.title}
            </Heading>
          </Box>

          {/* Symmetrical Description */}
          <Box h="36px">
            <Text fontSize="xs" color="gray.600" noOfLines={2} lineHeight="1.5">
              {post?.description}
            </Text>
          </Box>
        </VStack>

        {/* Bottom Section: Metadata, User Avatar & View Details Footer */}
        <VStack align="stretch" gap={2.5} mt="auto">
          {/* Location & Date Metadata Row */}
          <HStack fontSize="xs" color="gray.500" justify="space-between" pt={1}>
            <HStack gap={1.5} maxW="55%">
              <MapPin size={14} color="#718096" flexShrink={0} />
              <Text noOfLines={1}>{post?.location || 'Unknown Location'}</Text>
            </HStack>

            <HStack gap={1.5}>
              <Calendar size={14} color="#718096" flexShrink={0} />
              <Text>{formatDate(post?.incident_date || post?.created_at)}</Text>
            </HStack>
          </HStack>

          <Divider borderColor="gray.100" />

          {/* Owner Profile Avatar & Name */}
          <HStack gap={2.5}>
            <Avatar
              size="xs"
              name={post?.owner_name || 'User'}
              src={getOwnerAvatarUrl()}
            />
            <Text fontSize="xs" fontWeight="600" color="gray.800">
              {post?.owner_name || 'virat'}
            </Text>
          </HStack>

          <Divider borderColor="gray.100" />

          {/* Card Footer: Comments Icon kept, number count removed */}
          <Flex justify="space-between" align="center" pt={0.5}>
            <HStack gap={1.5} color="gray.600">
              <MessageSquare size={15} color="#718096" />
              <Text fontSize="xs" fontWeight="600" color="gray.700">
                Comments
              </Text>
            </HStack>

            <HStack
              gap={1}
              color="#0066ff"
              fontWeight="600"
              fontSize="xs"
              _hover={{ textDecoration: 'underline' }}
            >
              <Text>View Details</Text>
              <ArrowRight size={14} />
            </HStack>
          </Flex>
        </VStack>

      </VStack>
    </Box>
  );
};

export default PostCard;
