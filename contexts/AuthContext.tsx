import React, { createContext, useState, useContext, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { AuthContextType, User } from '@/types';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load stored auth data on mount
  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const [storedToken, storedUser] = await Promise.all([
        SecureStore.getItemAsync(TOKEN_KEY),
        SecureStore.getItemAsync(USER_KEY),
      ]);

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Error loading stored auth:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, otp: string) => {
    try {
      // TODO: Replace with actual API call
      // const response = await verifyOTP(email, otp);
      
      // Mock response for now
      const mockToken = 'mock_token_' + Date.now();
      const mockUser: User = {
        id: '1',
        email,
        full_name: 'Test User',
        created_at: new Date().toISOString(),
      };

      await SecureStore.setItemAsync(TOKEN_KEY, mockToken);
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(mockUser));
      
      setToken(mockToken);
      setUser(mockUser);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const register = async (email: string, fullName: string) => {
    try {
      // TODO: Replace with actual API call
      // const response = await registerUser(email, fullName);
      
      // Mock implementation - just store email for OTP verification
      console.log('Registering user:', { email, fullName });
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  };

  const sendOTP = async (email: string) => {
    try {
      // TODO: Replace with actual API call
      // await sendOTPRequest(email);
      console.log('Sending OTP to:', email);
    } catch (error) {
      console.error('Send OTP error:', error);
      throw error;
    }
  };

  const verifyOTP = async (email: string, otp: string) => {
    try {
      // TODO: Replace with actual API call
      // const response = await verifyOTPRequest(email, otp);
      
      // Mock response for now
      const mockToken = 'mock_token_' + Date.now();
      const mockUser: User = {
        id: '1',
        email,
        full_name: 'Test User',
        created_at: new Date().toISOString(),
      };

      await SecureStore.setItemAsync(TOKEN_KEY, mockToken);
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(mockUser));
      
      setToken(mockToken);
      setUser(mockUser);
      
      console.log('OTP verified for:', email);
    } catch (error) {
      console.error('Verify OTP error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await Promise.all([
        SecureStore.deleteItemAsync(TOKEN_KEY),
        SecureStore.deleteItemAsync(USER_KEY),
      ]);
      
      setToken(null);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated: !!token && !!user,
    login,
    register,
    sendOTP,
    verifyOTP,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
