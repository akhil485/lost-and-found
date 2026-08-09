import React from 'react';
import {
  Box,
  Container,
  VStack,
  Heading,
  Text,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel
} from '@chakra-ui/react';
import { LogIn, UserPlus } from 'lucide-react';
import Navbar from '../components/Navbar';
import Login from '../components/Authentication/Login';
import Signup from '../components/Authentication/Signup';

const HomePage = () => {
  return (
    <Box
      minH="100vh"
      display="flex"
      flexDirection="column"
      bgGradient="radial(circle at 10% 20%, rgba(224, 237, 255, 0.6) 0%, rgba(244, 247, 252, 1) 90%)"
    >
      {/* Top Navbar */}
      <Navbar />

      {/* Main Centered Content */}
      <Container maxW="540px" centerContent my="auto" py={{ base: 6, md: 10 }}>
        <VStack gap={6} w="100%">
          {/* Top Heading */}
          <Heading size="2xl" fontWeight="800" color="gray.900" textAlign="center" lineHeight="1.2">
            Welcome to <Text as="span" color="#0066ff">Lost & Found</Text>
          </Heading>

          {/* Centered Auth Card Container */}
          <Box
            bg="white"
            borderRadius="2xl"
            p={{ base: 6, md: 8 }}
            boxShadow="0 20px 40px -15px rgba(0, 102, 255, 0.12), 0 4px 20px rgba(0, 0, 0, 0.04)"
            border="1px solid"
            borderColor="gray.100"
            w="100%"
          >
            <Tabs variant="line" colorScheme="blue" isFitted>
              <TabList mb={5} borderColor="gray.100">
                <Tab fontWeight="600" fontSize="md" _selected={{ color: '#0066ff', borderColor: '#0066ff' }}>
                  <LogIn size={16} style={{ marginRight: '6px' }} /> Login
                </Tab>
                <Tab fontWeight="600" fontSize="md" _selected={{ color: '#0066ff', borderColor: '#0066ff' }}>
                  <UserPlus size={16} style={{ marginRight: '6px' }} /> Sign Up
                </Tab>
              </TabList>

              <TabPanels>
                {/* Login Form Component */}
                <TabPanel p={0}>
                  <Login />
                </TabPanel>

                {/* Sign Up Form Component */}
                <TabPanel p={0}>
                  <Signup />
                </TabPanel>
              </TabPanels>
            </Tabs>
          </Box>
        </VStack>
      </Container>

      {/* Footer */}
      <Text fontSize="xs" color="gray.400" textAlign="center" py={3}>
        © 2026 Lost & Found. All rights reserved.
      </Text>
    </Box>
  );
};

export default HomePage;
