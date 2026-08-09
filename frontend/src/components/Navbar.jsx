import React, { useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Flex,
  HStack,
  Heading,
  Button,
  Avatar,
  Text,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
  IconButton,
  useDisclosure
} from '@chakra-ui/react';
import { LogIn, LogOut, User, PackageSearch, Bell, FileText } from 'lucide-react';
import { ChatContext } from '../context/ChatProvider';
import UserProfile from './UserDetails/UserProfile';
import MyPostsModal from './UserDetails/MyPostsModal';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useContext(ChatContext);

  // Disclosures for My Profile and My Posts modals
  const profileDisclosure = useDisclosure();
  const postsDisclosure = useDisclosure();

  // Check if we are currently on an Auth page (HomePage / sign in page)
  const isAuthPage = location.pathname === '/' || location.pathname === '/login' || location.pathname === '/signup';

  // Logout handler that clears session and redirects to Home page (Login/Register)
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Helper to format full image URL for Cloudinary or local uploads
  const getAvatarUrl = () => {
    if (!user || !user.profile_image) {
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.full_name || 'U')}&background=0066ff&color=ffffff`;
    }
    let avatarPath = String(user.profile_image).replace(/\\/g, '/');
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
      <Box bg="white" borderBottom="1px solid" borderColor="gray.100" px={{ base: 4, md: 8, lg: 10 }} py={3.5} shadow="xs">
        <Flex maxW="98%" w="100%" mx="auto" align="center" justify="space-between">

          {/* Left Side: Application Logo & Name (closer to left edge) */}
          <HStack gap={3}>
            <Box
              w="38px"
              h="38px"
              bgGradient="linear(to-r, blue.500, blue.700)"
              borderRadius="10px"
              display="flex"
              alignItems="center"
              justifyContent="center"
              color="white"
              boxShadow="0 4px 10px rgba(0, 102, 255, 0.25)"
            >
              <PackageSearch size={22} />
            </Box>
            <Heading size="md" color="gray.900" fontWeight="700" letterSpacing="-0.5px">
              Lost & Found
            </Heading>
          </HStack>

          {/* Right Side: Bell Icon & Circular Profile Avatar (closer to right edge) */}
          {user ? (
            <HStack gap={3}>
              {/* Notification Bell Icon */}
              <IconButton
                aria-label="Notifications"
                icon={<Bell size={18} />}
                variant="ghost"
                borderRadius="full"
                color="gray.600"
                _hover={{ bg: 'gray.100', color: 'gray.900' }}
              />

              <Menu>
                <MenuButton as={Button} variant="ghost" p={1} borderRadius="full">
                  <HStack gap={2.5}>
                    <Avatar
                      size="sm"
                      name={user.full_name}
                      src={getAvatarUrl()}
                      borderRadius="full"
                      border="2px solid"
                      borderColor="#0066ff"
                      boxShadow="0 2px 8px rgba(0, 102, 255, 0.2)"
                    />
                    <Text fontSize="sm" fontWeight="600" color="gray.800" display={{ base: 'none', sm: 'block' }}>
                      {user.full_name}
                    </Text>
                  </HStack>
                </MenuButton>
                <MenuList border="1px solid" borderColor="gray.100" shadow="lg" borderRadius="lg">
                  <MenuItem icon={<User size={16} />} onClick={profileDisclosure.onOpen}>
                    My Profile
                  </MenuItem>
                  <MenuItem icon={<FileText size={16} />} onClick={postsDisclosure.onOpen}>
                    My Posts
                  </MenuItem>
                  <MenuDivider />
                  <MenuItem icon={<LogOut size={16} />} color="red.500" onClick={handleLogout}>
                    Logout
                  </MenuItem>
                </MenuList>
              </Menu>
            </HStack>
          ) : isAuthPage ? (
            /* Blank on login / sign in / home auth page when logged out */
            <Box />
          ) : (
            <Button
              bg="#0066ff"
              color="white"
              _hover={{ bg: '#0052cc' }}
              borderRadius="md"
              px={5}
              py={4}
              fontSize="sm"
              fontWeight="600"
              onClick={() => navigate('/')}
            >
              <LogIn size={16} style={{ marginRight: '6px' }} />
              Login / Signup
            </Button>
          )}

        </Flex>
      </Box>

      {/* User Profile Modal Dialog */}
      <UserProfile isOpen={profileDisclosure.isOpen} onClose={profileDisclosure.onClose} userData={user} />

      {/* My Posts Management Modal Dialog */}
      <MyPostsModal isOpen={postsDisclosure.isOpen} onClose={postsDisclosure.onClose} />
    </>
  );
};

export default Navbar;
