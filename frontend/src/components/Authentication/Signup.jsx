import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  VStack,
  Box,
  Heading,
  Text,
  FormControl,
  FormLabel,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Input,
  Button,
  Image,
  useToast
} from '@chakra-ui/react';
import { Mail, Lock, User, Phone, Eye, EyeOff, UserPlus } from 'lucide-react';
import { ChatContext } from '../../context/ChatProvider';

const Signup = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { setUser, setToken } = useContext(ChatContext);

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone_number: '',
    profile_image: null,
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { full_name, email, password, confirmPassword, phone_number } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle file picker selection for Cloudinary upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, profile_image: file });
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!full_name || !email || !password || !confirmPassword) {
      setError('Please fill in all required fields.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      const formDataToSend = new FormData();
      formDataToSend.append('full_name', full_name);
      formDataToSend.append('email', email);
      formDataToSend.append('password', password);
      if (phone_number) {
        formDataToSend.append('phone_number', phone_number);
      }
      if (formData.profile_image) {
        formDataToSend.append('image', formData.profile_image); // Cloudinary photo upload!
      }

      // Direct Axios call for Sign Up (Registration)
      const response = await axios.post('http://localhost:5000/api/user/register', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        setToken(response.data.token);
        setUser(response.data.user);

        toast({
          title: 'Account Created Successfully!',
          description: 'Welcome to Lost & Found!',
          status: 'success',
          duration: 3000,
          isClosable: true,
          position: 'top-right',
        });
        navigate('/posts');
      }
    } catch (err) {
      console.error('Registration error details:', err);
      setError(err.response?.data?.message || err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <VStack gap={3.5} align="stretch">
        <Box textAlign="center" mb={1}>
          <Heading size="md" color="gray.900" fontWeight="700">Create Account</Heading>
          <Text fontSize="sm" color="gray.500" mt={1}>Join Lost & Found to post and claim items</Text>
        </Box>

        {error && (
          <Box bg="red.50" border="1px solid" borderColor="red.200" color="red.600" p={3} borderRadius="md" fontSize="sm">
            {error}
          </Box>
        )}

        {/* Full Name */}
        <FormControl isRequired>
          <FormLabel fontSize="xs" fontWeight="600" color="gray.700" mb={1}>Full Name *</FormLabel>
          <InputGroup size="sm">
            <InputLeftElement pointerEvents="none" color="gray.400">
              <User size={15} />
            </InputLeftElement>
            <Input
              type="text"
              name="full_name"
              placeholder="Enter your full name"
              value={full_name}
              onChange={onChange}
              pl="2.3rem"
              borderRadius="md"
              borderColor="gray.200"
            />
          </InputGroup>
        </FormControl>

        {/* Email */}
        <FormControl isRequired>
          <FormLabel fontSize="xs" fontWeight="600" color="gray.700" mb={1}>Email Address *</FormLabel>
          <InputGroup size="sm">
            <InputLeftElement pointerEvents="none" color="gray.400">
              <Mail size={15} />
            </InputLeftElement>
            <Input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={email}
              onChange={onChange}
              pl="2.3rem"
              borderRadius="md"
              borderColor="gray.200"
            />
          </InputGroup>
        </FormControl>

        {/* Password */}
        <FormControl isRequired>
          <FormLabel fontSize="xs" fontWeight="600" color="gray.700" mb={1}>Password *</FormLabel>
          <InputGroup size="sm">
            <InputLeftElement pointerEvents="none" color="gray.400">
              <Lock size={15} />
            </InputLeftElement>
            <Input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Create a password"
              value={password}
              onChange={onChange}
              pl="2.3rem"
              pr="2.3rem"
              borderRadius="md"
              borderColor="gray.200"
            />
            <InputRightElement pr={1}>
              <Button size="xs" variant="ghost" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </Button>
            </InputRightElement>
          </InputGroup>
        </FormControl>

        {/* Confirm Password */}
        <FormControl isRequired>
          <FormLabel fontSize="xs" fontWeight="600" color="gray.700" mb={1}>Confirm Password *</FormLabel>
          <InputGroup size="sm">
            <InputLeftElement pointerEvents="none" color="gray.400">
              <Lock size={15} />
            </InputLeftElement>
            <Input
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={onChange}
              pl="2.3rem"
              pr="2.3rem"
              borderRadius="md"
              borderColor="gray.200"
            />
            <InputRightElement pr={1}>
              <Button size="xs" variant="ghost" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </Button>
            </InputRightElement>
          </InputGroup>
        </FormControl>

        {/* Mobile Number (Optional) */}
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="600" color="gray.700" mb={1}>Mobile Number (Optional)</FormLabel>
          <InputGroup size="sm">
            <InputLeftElement pointerEvents="none" color="gray.400">
              <Phone size={15} />
            </InputLeftElement>
            <Input
              type="tel"
              name="phone_number"
              placeholder="Enter mobile number"
              value={phone_number}
              onChange={onChange}
              pl="2.3rem"
              borderRadius="md"
              borderColor="gray.200"
            />
          </InputGroup>
        </FormControl>

        {/* Profile Photo File Upload (Cloudinary) */}
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="600" color="gray.700" mb={1}>Profile Photo (Optional - Cloudinary Upload)</FormLabel>
          <FormLabel
            htmlFor="file-upload-chakra"
            m={0}
            p={2.5}
            bg="gray.50"
            border="1px dashed"
            borderColor="gray.300"
            borderRadius="md"
            cursor="pointer"
            display="flex"
            alignItems="center"
            gap={3}
            _hover={{ borderColor: '#0066ff', bg: 'blue.50' }}
          >
            <Input
              id="file-upload-chakra"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              display="none"
            />
            <Box
              w="38px"
              h="38px"
              borderRadius="full"
              bg="blue.50"
              border="1px solid"
              borderColor="blue.100"
              display="flex"
              alignItems="center"
              justifyContent="center"
              overflow="hidden"
              flexShrink={0}
            >
              {imagePreview ? (
                <Image src={imagePreview} alt="Preview" w="100%" h="100%" objectFit="cover" />
              ) : (
                <User size={18} color="#0066ff" />
              )}
            </Box>
            <Box flex="1">
              <Text fontSize="xs" fontWeight="600" color="gray.800">
                {imagePreview ? 'Photo Selected' : 'Choose Profile Photo'}
              </Text>
              <Text fontSize="10px" color="gray.500">
                PNG, JPG, WEBP up to 5MB (Cloudinary)
              </Text>
            </Box>
            <Button size="xs" colorScheme="blue" variant="subtle" bg="blue.50" color="#0066ff">
              Browse
            </Button>
          </FormLabel>
        </FormControl>

        {/* Sign Up Submit Button */}
        <Button
          type="submit"
          bg="#0066ff"
          color="white"
          _hover={{ bg: '#0052cc' }}
          size="md"
          borderRadius="md"
          boxShadow="0 4px 12px rgba(0, 102, 255, 0.25)"
          mt={1}
          isLoading={loading}
        >
          <UserPlus size={16} style={{ marginRight: '6px' }} /> Sign Up
        </Button>
      </VStack>
    </form>
  );
};

export default Signup;
