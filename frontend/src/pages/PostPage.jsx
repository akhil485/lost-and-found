import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  SimpleGrid,
  Input,
  InputGroup,
  InputLeftElement,
  Flex,
  Spinner,
  IconButton
} from '@chakra-ui/react';
import { Search, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import { ChatContext } from '../context/ChatProvider';

// Sample fallback posts matching reference photo if database has 0 items
const DEMO_POSTS = [
  {
    id: 1,
    title: 'Blue iPhone 13 Pro',
    description: 'Lost near the Central Library on Friday afternoon. Has a dark blue case with a cardholder on the back.',
    post_type: 'LOST',
    category: 'Electronics',
    location: 'Central Library',
    incident_date: '2026-08-07',
    image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop',
    owner_name: 'Alex Smith',
    owner_avatar: 'https://ui-avatars.com/api/?name=Alex+Smith&background=0066ff&color=fff'
  },
  {
    id: 2,
    title: 'Black Leather Wallet',
    description: 'Found in front of the Main Building. Contains ID cards and some cash.',
    post_type: 'FOUND',
    category: 'Personal Items',
    location: 'Main Building',
    incident_date: '2026-08-08',
    image_url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop',
    owner_name: 'John Doe',
    owner_avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=38a169&color=fff'
  },
  {
    id: 3,
    title: 'Black Adidas Backpack',
    description: 'Lost in the college bus on Route 5. Has a water bottle pocket on the side.',
    post_type: 'LOST',
    category: 'Bags',
    location: 'College Bus Route 5',
    incident_date: '2026-08-06',
    image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop',
    owner_name: 'Sarah Rose',
    owner_avatar: 'https://ui-avatars.com/api/?name=Sarah+Rose&background=e53e3e&color=fff'
  },
  {
    id: 4,
    title: 'Keys with Brown Keychain',
    description: 'Found on the ground near the Parking Area. Includes 2 keys and a car remote.',
    post_type: 'FOUND',
    category: 'Accessories',
    location: 'Parking Area',
    incident_date: '2026-08-07',
    image_url: 'https://images.unsplash.com/photo-1582142839970-2b9328485065?w=600&auto=format&fit=crop',
    owner_name: 'Mike Kumar',
    owner_avatar: 'https://ui-avatars.com/api/?name=Mike+Kumar&background=dd6b20&color=fff'
  },
  {
    id: 5,
    title: 'Apple AirPods Pro',
    description: 'Lost in the Computer Lab on Thursday. White case with earbuds.',
    post_type: 'LOST',
    category: 'Electronics',
    location: 'Computer Lab',
    incident_date: '2026-08-05',
    image_url: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=600&auto=format&fit=crop',
    owner_name: 'Aman Patel',
    owner_avatar: 'https://ui-avatars.com/api/?name=Aman+Patel&background=3182ce&color=fff'
  },
  {
    id: 6,
    title: 'Spiral Notebook',
    description: 'Found in the Study Room (2nd Floor). Black cover with handwritten notes inside.',
    post_type: 'FOUND',
    category: 'Stationery',
    location: 'Study Room, 2nd Floor',
    incident_date: '2026-08-07',
    image_url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop',
    owner_name: 'Neha P.',
    owner_avatar: 'https://ui-avatars.com/api/?name=Neha+P&background=805ad5&color=fff'
  }
];

const ITEMS_PER_PAGE = 8;

const PostPage = () => {
  const navigate = useNavigate();
  const { user, token } = useContext(ChatContext);

  // Route Guard: Redirect logged-out users back to HomePage '/'
  useEffect(() => {
    if (!token && !user) {
      navigate('/', { replace: true });
    }
  }, [token, user, navigate]);

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('ALL'); // 'ALL' | 'LOST' | 'FOUND'
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch posts from backend API GET /api/posts
  const fetchPosts = async () => {
    try {
      setLoading(true);
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      const response = await axios.get('http://localhost:5000/api/posts', config);

      if (response.data.success && response.data.posts && response.data.posts.length > 0) {
        setPosts(response.data.posts);
      } else {
        // Fallback to sample demo posts matching reference photo if database is empty
        setPosts(DEMO_POSTS);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
      // Fallback demo posts if backend request fails or requires auth token
      setPosts(DEMO_POSTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [token]);

  // Filter posts based on selected tab (ALL / LOST / FOUND) and search query
  const filteredPosts = posts.filter((post) => {
    const matchesFilter =
      filterType === 'ALL' || post?.post_type?.toUpperCase() === filterType;
    const matchesSearch =
      searchQuery.trim() === '' ||
      post?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post?.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post?.description?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Calculate Pagination
  const totalPages = Math.ceil(filteredPosts.length / ITEMS_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedPosts = filteredPosts.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleFilterClick = (type) => {
    setFilterType(type);
    setCurrentPage(1); // Reset to first page on filter change
  };

  return (
    <Box minH="100vh" bg="#f8fafc">
      {/* Top Header Navbar */}
      <Navbar />

      {/* Main Full-Width Container (98% width with 24-40px edge padding) */}
      <Container maxW="98%" w="100%" px={{ base: 4, md: 8, lg: 10 }} py={8}>
        <VStack gap={7} align="stretch" w="100%">

          {/* Title & CTA Button Row (Stretches across available width) */}
          <Flex justify="space-between" align="center" flexWrap="wrap" gap={4} w="100%">
            <Box>
              <Heading size="lg" color="gray.900" fontWeight="800" letterSpacing="-0.5px">
                Lost & Found Items
              </Heading>
              <Text fontSize="sm" color="gray.500" mt={1}>
                Browse items reported by our community or post a new item.
              </Text>
            </Box>

            <Button
              bg="#0066ff"
              color="white"
              _hover={{ bg: '#0052cc' }}
              borderRadius="md"
              px={5}
              py={3.5}
              fontSize="sm"
              fontWeight="600"
              boxShadow="0 4px 14px rgba(0, 102, 255, 0.25)"
              onClick={() => navigate('/create-post')}
            >
              <Plus size={18} style={{ marginRight: '6px' }} />
              Report Lost / Found Item
            </Button>
          </Flex>

          {/* Search Bar & Filter Controls Row */}
          <Flex justify="space-between" align="center" flexWrap="wrap" gap={4} w="100%">
            {/* Search Input Box */}
            <InputGroup maxW="380px" w="100%">
              <InputLeftElement pointerEvents="none" color="gray.400" pl={2}>
                <Search size={16} />
              </InputLeftElement>
              <Input
                placeholder="Search items by title or category..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                bg="white"
                borderRadius="xl"
                borderColor="gray.200"
                fontSize="sm"
                _focus={{ borderColor: '#0066ff', boxShadow: '0 0 0 3px rgba(0, 102, 255, 0.12)' }}
              />
            </InputGroup>

            {/* Filter Pills: All | Lost | Found */}
            <HStack gap={2}>
              <Button
                size="sm"
                borderRadius="lg"
                px={4}
                fontWeight="600"
                bg={filterType === 'ALL' ? 'white' : 'transparent'}
                color={filterType === 'ALL' ? 'gray.900' : 'gray.600'}
                boxShadow={filterType === 'ALL' ? 'xs' : 'none'}
                border={filterType === 'ALL' ? '1px solid' : 'none'}
                borderColor="gray.200"
                _hover={{ bg: 'white' }}
                onClick={() => handleFilterClick('ALL')}
              >
                All
              </Button>

              <Button
                size="sm"
                borderRadius="lg"
                px={4}
                fontWeight="600"
                bg={filterType === 'LOST' ? 'red.100' : 'red.50'}
                color="red.600"
                _hover={{ bg: 'red.100' }}
                onClick={() => handleFilterClick('LOST')}
              >
                Lost
              </Button>

              <Button
                size="sm"
                borderRadius="lg"
                px={4}
                fontWeight="600"
                bg={filterType === 'FOUND' ? 'green.100' : 'green.50'}
                color="green.600"
                _hover={{ bg: 'green.100' }}
                onClick={() => handleFilterClick('FOUND')}
              >
                Found
              </Button>
            </HStack>
          </Flex>

          {/* Posts Grid Container (Responsive: 1 cols mobile, 2 cols tablet, 3-4 cols desktop) */}
          {loading ? (
            <Flex justify="center" align="center" py={16}>
              <Spinner size="xl" color="#0066ff" thickness="4px" />
            </Flex>
          ) : paginatedPosts.length === 0 ? (
            <Box bg="white" borderRadius="2xl" p={12} textAlign="center" border="1px solid" borderColor="gray.100">
              <Heading size="md" color="gray.700">No Posts Found</Heading>
              <Text fontSize="sm" color="gray.500" mt={2}>
                Try adjusting your search query or filter selection.
              </Text>
            </Box>
          ) : (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3, xl: 4 }} spacing={6} w="100%">
              {paginatedPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </SimpleGrid>
          )}

          {/* Pagination Controls Footer */}
          {totalPages > 1 && (
            <Flex justify="center" align="center" gap={4} pt={4}>
              <IconButton
                aria-label="Previous Page"
                icon={<ChevronLeft size={18} />}
                size="sm"
                isDisabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                bg="white"
                border="1px solid"
                borderColor="gray.200"
                borderRadius="md"
              />

              <Text fontSize="sm" fontWeight="600" color="gray.700">
                Page {currentPage} of {totalPages}
              </Text>

              <IconButton
                aria-label="Next Page"
                icon={<ChevronRight size={18} />}
                size="sm"
                isDisabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                bg="white"
                border="1px solid"
                borderColor="gray.200"
                borderRadius="md"
              />
            </Flex>
          )}

        </VStack>
      </Container>
    </Box>
  );
};

export default PostPage;
