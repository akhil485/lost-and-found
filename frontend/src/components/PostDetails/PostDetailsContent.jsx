import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Badge,
  Image,
  SimpleGrid,
  Button,
  Avatar,
  Divider,
  Flex,
  useDisclosure
} from '@chakra-ui/react';
import { MapPin, Calendar, ShieldCheck, MessageCircle, Flag } from 'lucide-react';
import UserProfile from '../UserDetails/UserProfile';

const PostDetailsContent = ({ post }) => {
  const isLost = post?.post_type?.toUpperCase() === 'LOST';
  const { isOpen, onOpen, onClose } = useDisclosure();

  // Parse image URLs (handles single string, JSON array string, local static upload path, or Cloudinary)
  const getPostImages = () => {
    if (!post || !post.image_url) {
      return ['https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop'];
    }

    let raw = post.image_url;
    let imageList = [];

    if (typeof raw === 'string' && raw.startsWith('[')) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          imageList = parsed;
        }
      } catch (e) {
        console.error('Error parsing image_url JSON:', e);
      }
    }

    if (imageList.length === 0 && raw) {
      imageList = [raw];
    }

    return imageList.map((imgPath) => {
      let pathStr = String(imgPath).replace(/\\/g, '/');
      if (pathStr.startsWith('http')) return pathStr;
      if (!pathStr.startsWith('/')) pathStr = '/' + pathStr;
      return `http://localhost:5000${pathStr}`;
    });
  };

  const images = getPostImages();
  const [activeImage, setActiveImage] = useState(images[0] || '');

  useEffect(() => {
    if (images && images.length > 0) {
      setActiveImage(images[0]);
    }
  }, [post]);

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

  return (
    <>
      <VStack align="stretch" gap={6} w="100%">

        {/* Top Main Post Card */}
        <Box bg="white" borderRadius="2xl" p={{ base: 5, md: 7 }} border="1px solid" borderColor="gray.100" shadow="xs">
          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={8}>

            {/* Left Column: Cover Image & Optional Multi-Photo Thumbnail Row */}
            <VStack align="stretch" gap={3}>
              <Box h="360px" w="100%" borderRadius="xl" overflow="hidden" bg="gray.100">
                <Image
                  src={activeImage}
                  alt={post?.title || 'Item image'}
                  w="100%"
                  h="100%"
                  objectFit="cover"
                />
              </Box>

              {/* Thumbnail selector row if multiple uploaded images exist */}
              {images.length > 1 && (
                <HStack gap={3} flexWrap="wrap">
                  {images.map((imgUrl, idx) => (
                    <Box
                      key={idx}
                      w="70px"
                      h="60px"
                      borderRadius="lg"
                      overflow="hidden"
                      border="2px solid"
                      borderColor={activeImage === imgUrl ? '#0066ff' : 'transparent'}
                      cursor="pointer"
                      onClick={() => setActiveImage(imgUrl)}
                    >
                      <Image src={imgUrl} alt={`Thumb ${idx}`} w="100%" h="100%" objectFit="cover" />
                    </Box>
                  ))}
                </HStack>
              )}
            </VStack>

            {/* Right Column: Information & Details */}
            <VStack align="stretch" gap={4.5} justify="space-between">
              <VStack align="stretch" gap={3}>

                {/* Badge (Top-Left) & Status (Top-Right) */}
                <Flex justify="space-between" align="center">
                  <Badge
                    bg={isLost ? 'red.50' : 'green.50'}
                    color={isLost ? 'red.600' : 'green.600'}
                    fontSize="xs"
                    fontWeight="700"
                    px={3}
                    py={1}
                    borderRadius="md"
                  >
                    {isLost ? 'Lost' : 'Found'}
                  </Badge>

                  {/* Status placed in top right corner */}
                  <Text fontSize="xs" fontWeight="700" color="#0066ff" textTransform="uppercase">
                    {post?.status || 'OPEN'}
                  </Text>
                </Flex>

                {/* Title */}
                <Heading size="lg" color="gray.900" fontWeight="800" letterSpacing="-0.5px">
                  {post?.title || 'Lost Brown Wallet'}
                </Heading>

                {/* Metadata Row */}
                <HStack fontSize="xs" color="gray.500" gap={5} flexWrap="wrap">
                  <HStack gap={1.5}>
                    <MapPin size={15} color="#718096" />
                    <Text>{post?.location || 'SRKR Engineering College Library'}</Text>
                  </HStack>

                  <HStack gap={1.5}>
                    <Calendar size={15} color="#718096" />
                    <Text>{post?.incident_date || 'Aug 8, 2026'}</Text>
                  </HStack>

                  <Text color="gray.400">Recently</Text>
                </HStack>

                <Divider borderColor="gray.100" my={1} />

                {/* Description */}
                <Box>
                  <Text fontSize="xs" fontWeight="700" color="gray.800" mb={1} textTransform="uppercase" letterSpacing="0.5px">
                    Description
                  </Text>
                  <Text fontSize="sm" color="gray.600" lineHeight="1.6">
                    {post?.description || 'I lost my brown leather wallet near the library reading room around 5 PM.'}
                  </Text>
                </Box>

                {/* Key Details Section */}
                <Box pt={2}>
                  <Text fontSize="xs" fontWeight="700" color="gray.800" mb={2} textTransform="uppercase" letterSpacing="0.5px">
                    Details
                  </Text>
                  <VStack align="stretch" gap={2} fontSize="xs">
                    <Flex justify="space-between">
                      <Text color="gray.500" fontWeight="500">Item Name</Text>
                      <Text color="gray.800" fontWeight="600">{post?.item_name || post?.title || 'Leather Wallet'}</Text>
                    </Flex>
                    <Flex justify="space-between">
                      <Text color="gray.500" fontWeight="500">Category</Text>
                      <Text color="gray.800" fontWeight="600">{post?.category || 'Personal Items'}</Text>
                    </Flex>
                    <Flex justify="space-between">
                      <Text color="gray.500" fontWeight="500">Item Color</Text>
                      <Text color="gray.800" fontWeight="600">{post?.item_color || 'Brown'}</Text>
                    </Flex>
                    <Flex justify="space-between">
                      <Text color="gray.500" fontWeight="500">Lost Time</Text>
                      <Text color="gray.800" fontWeight="600">{post?.lost_time || 'Around 5:00 PM'}</Text>
                    </Flex>
                  </VStack>
                </Box>

              </VStack>

              <Divider borderColor="gray.100" my={1} />

              {/* Posted By Info Box */}
              <Box>
                <Text fontSize="xs" fontWeight="700" color="gray.800" mb={2} textTransform="uppercase" letterSpacing="0.5px">
                  Posted By
                </Text>
                <Flex justify="space-between" align="center">
                  <HStack gap={3}>
                    <Avatar size="md" name={post?.owner_name || 'virat'} src={getOwnerAvatarUrl()} />
                    <Box>
                      <Text fontSize="sm" fontWeight="700" color="gray.900">
                        {post?.owner_name || 'virat'}
                      </Text>
                      <Text fontSize="xs" color="gray.400">
                        Member since Aug 2025
                      </Text>
                    </Box>
                  </HStack>

                  {/* View Profile Button triggers UserProfile Modal */}
                  <Button
                    size="sm"
                    variant="outline"
                    borderColor="gray.200"
                    borderRadius="md"
                    fontSize="xs"
                    onClick={onOpen}
                  >
                    View Profile
                  </Button>
                </Flex>
              </Box>

            </VStack>

          </SimpleGrid>
        </Box>

        {/* Bottom Action Banner */}
        <Box bg="white" borderRadius="xl" p={5} border="1px solid" borderColor="gray.100" shadow="xs">
          <Flex justify="space-between" align="center" flexWrap="wrap" gap={4}>
            <HStack gap={3}>
              <Box color="#0066ff" p={2} bg="blue.50" borderRadius="lg">
                <ShieldCheck size={24} />
              </Box>
              <Box>
                <Text fontSize="sm" fontWeight="700" color="gray.900">
                  Please help us get this item back to its owner
                </Text>
                <Text fontSize="xs" color="gray.500">
                  If you found this item or have any information, please contact the owner directly or report it to help us reunite it.
                </Text>
              </Box>
            </HStack>

            <HStack gap={3}>
              <Button bg="#0066ff" color="white" _hover={{ bg: '#0052cc' }} size="md" borderRadius="md" px={5} fontSize="xs">
                <MessageCircle size={16} style={{ marginRight: '6px' }} />
                Contact Poster
              </Button>
              <Button variant="outline" borderColor="gray.200" size="md" borderRadius="md" px={4} fontSize="xs">
                <Flag size={16} style={{ marginRight: '6px' }} />
                Report Post
              </Button>
            </HStack>
          </Flex>
        </Box>

      </VStack>

      {/* Reusable User Profile Modal Dialog for Poster Details */}
      <UserProfile
        isOpen={isOpen}
        onClose={onClose}
        userData={{
          full_name: post?.owner_name || 'virat',
          email: post?.owner_email || 'viratkohli@gmail.com',
          profile_image: post?.owner_avatar,
          phone_number: post?.owner_phone
        }}
      />
    </>
  );
};

export default PostDetailsContent;
