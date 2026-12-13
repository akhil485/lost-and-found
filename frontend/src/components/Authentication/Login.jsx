import React, { useState, useContext, useEffect } from 'react';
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
  Flex,
  useToast
} from '@chakra-ui/react';
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react';
import { ChatContext } from '../../context/ChatProvider';
import { requestGoogleAccessToken } from '../../utils/googleAuth';

const Login = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { setUser, setToken } = useContext(ChatContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleClientId, setGoogleClientId] = useState(() => (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim());
  const [error, setError] = useState('');

  useEffect(() => {
    if (googleClientId) return;
    let isMounted = true;
    axios.get('/api/user/google-config')
      .then((res) => {
        const fetchedId = (res.data?.clientId || '').trim();
        if (isMounted && fetchedId) {
          setGoogleClientId(fetchedId);
        }
      })
      .catch(() => {
        // Handled lazily on click if config endpoint is temporarily unreachable
      });
    return () => {
      isMounted = false;
    };
  }, [googleClientId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in both email and password.');
      return;
    }

    try {
      setLoading(true);
      // Direct Axios call for Login
      const response = await axios.post('/api/user/login', {
        email,
        password,
      });

      if (response.data.success) {
        setToken(response.data.token);
        setUser(response.data.user);

        toast({
          title: 'Login Successful!',
          description: 'Welcome back to Lost & Found!',
          status: 'success',
          duration: 3000,
          isClosable: true,
          position: 'top-right',
        });
        navigate('/posts');
      }
    } catch (err) {
      console.error('Login error details:', err);
      setError(err.response?.data?.message || err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    try {
      setGoogleLoading(true);
      let clientId = googleClientId;

      if (!clientId) {
        const configRes = await axios.get('/api/user/google-config');
        clientId = (configRes.data?.clientId || '').trim();
        if (clientId) {
          setGoogleClientId(clientId);
        }
      }

      if (!clientId) {
        setError('Google Sign-In is not configured yet. Please set GOOGLE_CLIENT_ID in backend/.env.');
        return;
      }

      const accessToken = await requestGoogleAccessToken(clientId);
      const response = await axios.post('/api/user/google', { access_token: accessToken });

      if (response.data.success) {
        setToken(response.data.token);
        setUser(response.data.user);

        toast({
          title: 'Login Successful!',
          description: 'Welcome back to Lost & Found!',
          status: 'success',
          duration: 3000,
          isClosable: true,
          position: 'top-right',
        });
        navigate('/posts');
      }
    } catch (err) {
      if (err?.code === 'popup_closed') {
        return;
      }
      console.error('Google login error details:', err);
      setError(err.response?.data?.message || err.message || 'Google login failed. Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <VStack gap={4} align="stretch">
        <Box textAlign="center" mb={2}>
          <Heading size="md" color="gray.900" fontWeight="700">Welcome Back!</Heading>
          <Text fontSize="sm" color="gray.500" mt={1}>Login to continue to Lost & Found</Text>
        </Box>

        {error && (
          <Box bg="red.50" border="1px solid" borderColor="red.200" color="red.600" p={3} borderRadius="md" fontSize="sm">
            {error}
          </Box>
        )}

        {/* Email */}
        <FormControl isRequired>
          <FormLabel fontSize="xs" fontWeight="600" color="gray.700" mb={1}>Email Address</FormLabel>
          <InputGroup size="md">
            <InputLeftElement pointerEvents="none" color="gray.400" pl={3}>
              <Mail size={16} />
            </InputLeftElement>
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              pl="2.5rem"
              borderRadius="md"
              borderColor="gray.200"
              _focus={{ borderColor: '#0066ff', boxShadow: '0 0 0 3px rgba(0, 102, 255, 0.12)' }}
            />
          </InputGroup>
        </FormControl>

        {/* Password */}
        <FormControl isRequired>
          <FormLabel fontSize="xs" fontWeight="600" color="gray.700" mb={1}>Password</FormLabel>
          <InputGroup size="md">
            <InputLeftElement pointerEvents="none" color="gray.400" pl={3}>
              <Lock size={16} />
            </InputLeftElement>
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              pl="2.5rem"
              pr="2.5rem"
              borderRadius="md"
              borderColor="gray.200"
              _focus={{ borderColor: '#0066ff', boxShadow: '0 0 0 3px rgba(0, 102, 255, 0.12)' }}
            />
            <InputRightElement pr={2}>
              <Button type="button" size="sm" variant="ghost" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </Button>
            </InputRightElement>
          </InputGroup>
        </FormControl>

        {/* Login Submit Button */}
        <Button
          type="submit"
          bg="#0066ff"
          color="white"
          _hover={{ bg: '#0052cc' }}
          size="lg"
          fontSize="md"
          borderRadius="md"
          boxShadow="0 4px 12px rgba(0, 102, 255, 0.25)"
          mt={2}
          isLoading={loading}
          isDisabled={loading || googleLoading}
        >
          <LogIn size={18} style={{ marginRight: '6px' }} /> Login
        </Button>

        {/* OR Divider */}
        <Flex align="center" my={2}>
          <Box flex="1" h="1px" bg="gray.200" />
          <Text px={3} fontSize="xs" color="gray.400" fontWeight="600">OR</Text>
          <Box flex="1" h="1px" bg="gray.200" />
        </Flex>

        {/* Google Button */}
        <Button
          type="button"
          variant="outline"
          borderColor="gray.200"
          color="gray.700"
          size="md"
          borderRadius="md"
          _hover={{ bg: 'gray.50' }}
          onClick={handleGoogleLogin}
          isLoading={googleLoading}
          loadingText="Connecting to Google..."
          isDisabled={loading || googleLoading}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" style={{ marginRight: '8px' }}>
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          Continue with Google
        </Button>
      </VStack>
    </form>
  );
};

export default Login;
