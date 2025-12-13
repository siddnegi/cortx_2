export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://72.61.169.151:8000';

export const API_ENDPOINTS = {
  // Auth
  signup: `${API_BASE_URL}/api/auth/signup`,
  sendOtp: `${API_BASE_URL}/api/auth/send-otp`,
  verifyOtp: `${API_BASE_URL}/api/auth/verify-otp`,
  me: `${API_BASE_URL}/api/auth/me`,
  logout: `${API_BASE_URL}/api/auth/logout`,
  
  // Conversations
  conversations: `${API_BASE_URL}/api/conversations`,
  conversation: (id: string) => `${API_BASE_URL}/api/conversations/${id}`,
  query: (id: string) => `${API_BASE_URL}/api/conversations/${id}/query`,
  task: (taskId: string) => `${API_BASE_URL}/api/tasks/${taskId}`,
  streamQuery: (id: string) => `${API_BASE_URL}/api/conversations/${id}/stream`,
  
  // Health
  health: `${API_BASE_URL}/api/health`,
};
