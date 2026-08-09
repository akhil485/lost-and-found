import React, { useState, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  FormControl,
  FormLabel,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Textarea,
  Radio,
  RadioGroup,
  Button,
  SimpleGrid,
  Flex,
  Image,
  useToast,
  IconButton
} from '@chakra-ui/react';
import {
  UploadCloud,
  MapPin,
  Calendar,
  Clock,
  Lightbulb,
  CheckCircle2,
  Info,
  Send,
  X
} from 'lucide-react';
import { ChatContext } from '../../context/ChatProvider';

const CreatePost = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { token } = useContext(ChatContext);
  const fileInputRef = useRef(null);

  const [postType, setPostType] = useState('LOST');
  const [category, setCategory] = useState('');
  const [itemName, setItemName] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [lostTime, setLostTime] = useState('');
  const [itemColor, setItemColor] = useState('');

  // Multiple image upload states
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Get today's date in YYYY-MM-DD format for max date restriction
  const todayDateStr = new Date().toISOString().split('T')[0];

  // Handle multiple file selection safely
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      const updatedFiles = [...imageFiles, ...selectedFiles].slice(0, 5); // Max 5 images

      setImageFiles(updatedFiles);

      // Generate Data URLs for previews
      const previewPromises = updatedFiles.map((file) => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(file);
        });
      });

      Promise.all(previewPromises).then((previews) => {
        setImagePreviews(previews);
      });
    }
  };

  // Remove individual image from array
  const removeImage = (indexToRemove) => {
    const updatedFiles = imageFiles.filter((_, idx) => idx !== indexToRemove);
    const updatedPreviews = imagePreviews.filter((_, idx) => idx !== indexToRemove);
    setImageFiles(updatedFiles);
    setImagePreviews(updatedPreviews);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!category || !itemName || !title || !description || !location || !incidentDate) {
      setError('Please fill in all mandatory fields marked with *');
      return;
    }

    // Validate that incident date is not in the future
    if (incidentDate > todayDateStr) {
      setError('Incident date cannot be in the future.');
      return;
    }

    if (imageFiles.length === 0) {
      setError('Please add at least one image of the item (Images are mandatory).');
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('post_type', postType);
      formData.append('category', category);
      formData.append('item_name', itemName);
      formData.append('location', location);
      formData.append('incident_date', incidentDate);
      if (lostTime) formData.append('lost_time', lostTime);
      if (itemColor) formData.append('item_color', itemColor);
      formData.append('status', 'OPEN'); // Status is ALWAYS OPEN on creation

      // Append all multiple image files
      imageFiles.forEach((file) => {
        formData.append('image', file);
      });

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      };

      const response = await axios.post('http://localhost:5000/api/posts', formData, config);

      if (response.data.success) {
        toast({
          title: 'Post Created Successfully!',
          description: 'Your lost/found item post is now live.',
          status: 'success',
          duration: 3000,
          isClosable: true,
          position: 'top-right'
        });
        navigate('/posts');
      }
    } catch (err) {
      console.error('Create post error:', err);
      setError(err.response?.data?.message || 'Failed to create post. Please log in and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <SimpleGrid columns={{ base: 1, lg: 12 }} spacing={8} w="100%">

        {/* Hidden Multiple File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        {/* Left Main Form Container (8 Cols) */}
        <Box
          gridColumn={{ base: 'span 1', lg: 'span 8' }}
          bg="white"
          borderRadius="2xl"
          p={{ base: 5, md: 8 }}
          border="1px solid"
          borderColor="gray.100"
          shadow="xs"
        >
          <VStack align="stretch" gap={5}>

            {error && (
              <Box bg="red.50" border="1px solid" borderColor="red.200" color="red.600" p={3} borderRadius="md" fontSize="xs">
                {error}
              </Box>
            )}

            {/* Post Type Radio Toggle */}
            <FormControl isRequired>
              <FormLabel fontSize="xs" fontWeight="700" color="gray.800">
                Post Type *
              </FormLabel>
              <RadioGroup value={postType} onChange={setPostType}>
                <HStack gap={4}>
                  <Box
                    as="label"
                    cursor="pointer"
                    border="1px solid"
                    borderColor={postType === 'LOST' ? 'red.400' : 'gray.200'}
                    bg={postType === 'LOST' ? 'red.50' : 'white'}
                    px={5}
                    py={2}
                    borderRadius="lg"
                    display="flex"
                    alignItems="center"
                    gap={2}
                  >
                    <Radio value="LOST" colorScheme="red" />
                    <Text fontSize="xs" fontWeight="700" color={postType === 'LOST' ? 'red.600' : 'gray.700'}>
                      Lost
                    </Text>
                  </Box>

                  <Box
                    as="label"
                    cursor="pointer"
                    border="1px solid"
                    borderColor={postType === 'FOUND' ? 'green.400' : 'gray.200'}
                    bg={postType === 'FOUND' ? 'green.50' : 'white'}
                    px={5}
                    py={2}
                    borderRadius="lg"
                    display="flex"
                    alignItems="center"
                    gap={2}
                  >
                    <Radio value="FOUND" colorScheme="green" />
                    <Text fontSize="xs" fontWeight="700" color={postType === 'FOUND' ? 'green.600' : 'gray.700'}>
                      Found
                    </Text>
                  </Box>
                </HStack>
              </RadioGroup>
            </FormControl>

            {/* Row 1: Category & Item Name */}
            <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4}>
              <FormControl isRequired>
                <FormLabel fontSize="xs" fontWeight="700" color="gray.800">Category *</FormLabel>
                <Select
                  placeholder="Select category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  fontSize="xs"
                  borderRadius="md"
                  borderColor="gray.200"
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Personal Items">Personal Items</option>
                  <option value="Wallet">Wallet</option>
                  <option value="Bags">Bags</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Stationery">Stationery</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Other">Other</option>
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize="xs" fontWeight="700" color="gray.800">Item Name *</FormLabel>
                <Input
                  placeholder="e.g., Brown Leather Wallet"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  fontSize="xs"
                  borderRadius="md"
                  borderColor="gray.200"
                />
              </FormControl>
            </SimpleGrid>

            {/* Title */}
            <FormControl isRequired>
              <Flex justify="space-between" align="center">
                <FormLabel fontSize="xs" fontWeight="700" color="gray.800" mb={1}>Title *</FormLabel>
                <Text fontSize="10px" color="gray.400">{title.length}/100</Text>
              </Flex>
              <Input
                placeholder="e.g., Lost Brown Wallet Near Library"
                value={title}
                onChange={(e) => setTitle(e.target.value.slice(0, 100))}
                fontSize="xs"
                borderRadius="md"
                borderColor="gray.200"
              />
            </FormControl>

            {/* Description */}
            <FormControl isRequired>
              <Flex justify="space-between" align="center">
                <FormLabel fontSize="xs" fontWeight="700" color="gray.800" mb={1}>Description *</FormLabel>
                <Text fontSize="10px" color="gray.400">{description.length}/500</Text>
              </Flex>
              <Textarea
                placeholder="Provide more details about the item..."
                value={description}
                onChange={(e) => setDescription(e.target.value.slice(0, 500))}
                fontSize="xs"
                borderRadius="md"
                rows={4}
                borderColor="gray.200"
              />
            </FormControl>

            {/* Row 2: Location & Incident Date */}
            <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4}>
              <FormControl isRequired>
                <FormLabel fontSize="xs" fontWeight="700" color="gray.800">Location *</FormLabel>
                <InputGroup size="sm">
                  <InputLeftElement pointerEvents="none" color="gray.400">
                    <MapPin size={14} />
                  </InputLeftElement>
                  <Input
                    placeholder="e.g., Library Reading Room"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    fontSize="xs"
                    pl="2.2rem"
                    borderRadius="md"
                    borderColor="gray.200"
                  />
                </InputGroup>
              </FormControl>

              {/* Incident Date Input (Max today restricted, no future dates) */}
              <FormControl isRequired>
                <FormLabel fontSize="xs" fontWeight="700" color="gray.800">
                  Incident Date (Max Today) *
                </FormLabel>
                <InputGroup size="sm">
                  <InputLeftElement pointerEvents="none" color="gray.400">
                    <Calendar size={14} />
                  </InputLeftElement>
                  <Input
                    type="date"
                    max={todayDateStr}
                    value={incidentDate}
                    onChange={(e) => setIncidentDate(e.target.value)}
                    fontSize="xs"
                    pl="2.2rem"
                    borderRadius="md"
                    borderColor="gray.200"
                  />
                </InputGroup>
              </FormControl>
            </SimpleGrid>

            {/* Row 3: Lost Time & Item Color */}
            <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4}>
              <FormControl>
                <FormLabel fontSize="xs" fontWeight="700" color="gray.800">Lost Time (Around)</FormLabel>
                <InputGroup size="sm">
                  <InputLeftElement pointerEvents="none" color="gray.400">
                    <Clock size={14} />
                  </InputLeftElement>
                  <Input
                    placeholder="e.g., Around 5:00 PM"
                    value={lostTime}
                    onChange={(e) => setLostTime(e.target.value)}
                    fontSize="xs"
                    pl="2.2rem"
                    borderRadius="md"
                    borderColor="gray.200"
                  />
                </InputGroup>
              </FormControl>

              <FormControl>
                <FormLabel fontSize="xs" fontWeight="700" color="gray.800">Item Color</FormLabel>
                <Input
                  size="sm"
                  placeholder="e.g., Brown"
                  value={itemColor}
                  onChange={(e) => setItemColor(e.target.value)}
                  fontSize="xs"
                  borderRadius="md"
                  borderColor="gray.200"
                />
              </FormControl>
            </SimpleGrid>

            {/* Multiple Images Upload Dropzone */}
            <FormControl isRequired>
              <Flex justify="space-between" align="center" mb={1}>
                <FormLabel fontSize="xs" fontWeight="700" color="gray.800" m={0}>
                  Images (Multiple Supported) *
                </FormLabel>
                <Text fontSize="10px" color="gray.400">
                  {imageFiles.length}/5 images added
                </Text>
              </Flex>

              <VStack align="stretch" gap={3}>
                {/* Upload Dropzone Box */}
                {imageFiles.length < 5 && (
                  <Box
                    p={5}
                    bg="gray.50"
                    border="1px dashed"
                    borderColor="gray.300"
                    borderRadius="xl"
                    cursor="pointer"
                    textAlign="center"
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                    justifyContent="center"
                    _hover={{ bg: 'blue.50', borderColor: '#0066ff' }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Box color="#0066ff" mb={1.5}>
                      <UploadCloud size={26} />
                    </Box>
                    <Text fontSize="xs" fontWeight="700" color="gray.800">
                      Click to upload images (Multiple selection enabled)
                    </Text>
                    <Text fontSize="10px" color="gray.500" mt={0.5}>
                      PNG, JPG, JPEG up to 5MB (Select up to 5 photos)
                    </Text>
                  </Box>
                )}

                {/* Multiple Image Preview Thumbnail Grid */}
                {imagePreviews.length > 0 && (
                  <HStack gap={3} flexWrap="wrap" pt={1}>
                    {imagePreviews.map((previewUrl, idx) => (
                      <Box
                        key={idx}
                        position="relative"
                        w="100px"
                        h="90px"
                        borderRadius="lg"
                        overflow="hidden"
                        border="1px solid"
                        borderColor="gray.200"
                        shadow="xs"
                      >
                        <Image src={previewUrl} alt={`Uploaded ${idx + 1}`} w="100%" h="100%" objectFit="cover" />
                        <IconButton
                          aria-label="Remove image"
                          icon={<X size={13} />}
                          size="xs"
                          colorScheme="red"
                          position="absolute"
                          top={1}
                          right={1}
                          borderRadius="full"
                          onClick={() => removeImage(idx)}
                        />
                      </Box>
                    ))}
                  </HStack>
                )}
              </VStack>
            </FormControl>

            {/* Buttons Row */}
            <Flex justify="flex-end" gap={3} pt={4} borderTop="1px solid" borderColor="gray.100">
              <Button
                variant="outline"
                borderColor="gray.200"
                size="md"
                borderRadius="md"
                px={6}
                fontSize="xs"
                onClick={() => navigate('/posts')}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                bg="#0066ff"
                color="white"
                _hover={{ bg: '#0052cc' }}
                size="md"
                borderRadius="md"
                px={6}
                fontSize="xs"
                isLoading={loading}
              >
                <Send size={15} style={{ marginRight: '6px' }} /> Create Post
              </Button>
            </Flex>

          </VStack>
        </Box>

        {/* Right Side: Tips Card & Information (4 Cols) */}
        <Box gridColumn={{ base: 'span 1', lg: 'span 4' }}>
          <VStack align="stretch" gap={5}>

            {/* Tips Card */}
            <Box bg="white" borderRadius="2xl" p={6} border="1px solid" borderColor="gray.100" shadow="xs">
              <HStack gap={2.5} mb={4} color="#0066ff">
                <Lightbulb size={20} />
                <Heading size="xs" color="gray.900" fontWeight="700">
                  Tips for a good post
                </Heading>
              </HStack>

              <VStack align="stretch" gap={3.5} fontSize="xs" color="gray.600">
                <HStack align="flex-start" gap={2.5}>
                  <CheckCircle2 size={16} color="#0066ff" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <Text>Provide clear and accurate information</Text>
                </HStack>

                <HStack align="flex-start" gap={2.5}>
                  <CheckCircle2 size={16} color="#0066ff" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <Text>Add high quality images of the item</Text>
                </HStack>

                <HStack align="flex-start" gap={2.5}>
                  <CheckCircle2 size={16} color="#0066ff" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <Text>You can add maximum five images or post</Text>
                </HStack>

                <HStack align="flex-start" gap={2.5}>
                  <CheckCircle2 size={16} color="#0066ff" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <Text>Mention the exact location and time</Text>
                </HStack>

                <HStack align="flex-start" gap={2.5}>
                  <CheckCircle2 size={16} color="#0066ff" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <Text>Check your details before posting</Text>
                </HStack>
              </VStack>
            </Box>

            {/* Mandatory Image Callout Card */}
            <Box bg="blue.50" borderRadius="xl" p={5} border="1px solid" borderColor="blue.100">
              <HStack align="flex-start" gap={3}>
                <Info size={20} color="#0066ff" style={{ flexShrink: 0, marginTop: '2px' }} />
                <Box>
                  <Text fontSize="xs" fontWeight="700" color="gray.900" mb={1}>
                    Images are mandatory
                  </Text>
                  <Text fontSize="11px" color="gray.600" lineHeight="1.5">
                    Please add at least one image of the item to create a post. Up to 5 photos supported.
                  </Text>
                </Box>
              </HStack>
            </Box>

          </VStack>
        </Box>

      </SimpleGrid>
    </form>
  );
};

export default CreatePost;
