import React from 'react';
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
  Text,
  Avatar
} from '@chakra-ui/react';

const UserProfile = ({ isOpen, onClose, userData }) => {
  if (!userData) return null;

  const name = userData.full_name || userData.name || 'User Profile';
  const email = userData.email || 'Not provided';
  const phone = userData.phone_number || userData.phone || null;

  // Format avatar URL safely
  const getAvatarUrl = () => {
    if (!userData.profile_image) {
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0066ff&color=ffffff&size=128`;
    }
    let avatarPath = String(userData.profile_image).replace(/\\/g, '/');
    if (avatarPath.startsWith('http')) {
      return avatarPath;
    }
    if (!avatarPath.startsWith('/')) {
      avatarPath = '/' + avatarPath;
    }
    return `http://localhost:5000${avatarPath}`;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="md">
      <ModalOverlay bg="blackAlpha.400" backdropFilter="blur(3px)" />
      <ModalContent borderRadius="2xl" p={4} bg="white" shadow="2xl">
        {/* Header Title & Close Icon */}
        <ModalHeader fontSize="2xl" fontWeight="800" color="gray.900" pt={2} pb={2}>
          {name}
        </ModalHeader>
        <ModalCloseButton top={6} right={6} color="gray.500" fontSize="sm" />

        <ModalBody py={4}>
          <VStack gap={4} align="flex-start">
            {/* Large Circular User Image */}
            <Avatar
              size="2xl"
              name={name}
              src={getAvatarUrl()}
              border="3px solid"
              borderColor="gray.100"
              shadow="sm"
              mb={2}
            />

            {/* 1. Username Display */}
            <Text fontSize="xl" fontWeight="600" color="gray.900">
              User Name: {name}
            </Text>

            {/* 2. User Email Display */}
            <Text fontSize="xl" fontWeight="500" color="gray.800">
              Email: {email}
            </Text>

            {/* 3. User Mobile Number Display (if available) */}
            {phone && (
              <Text fontSize="lg" fontWeight="500" color="gray.700">
                Mobile: {phone}
              </Text>
            )}
          </VStack>
        </ModalBody>

        {/* Footer Close Button */}
        <ModalFooter pt={2}>
          <Button
            bg="#0066ff"
            color="white"
            _hover={{ bg: '#0052cc' }}
            borderRadius="lg"
            px={7}
            py={2.5}
            fontSize="sm"
            fontWeight="600"
            onClick={onClose}
          >
            Close
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default UserProfile;
