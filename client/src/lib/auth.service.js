import { api } from './api.js';

export const authService = {
  // Login user
  login: async (credentials) => {
    const data = await api.post('/auth/login', {
      email: credentials.email,
      password: credentials.password,
    });
    
    return {
      accessToken: data.token,
      user: data.user,
    };
  },

  // Register new user
  register: async (userData) => {
    const data = await api.post('/auth/register', {
      name: userData.name,
      email: userData.email,
      password: userData.password, 
      phoneNumber: userData.phoneNumber,
      city: userData.city,
      country: userData.country,
    });

    return {
      accessToken: data.token,
      user: data.user,
    };
  },

  // Get current user
  getMe: async () => {
    const data = await api.get('/auth/me');
    return data.user;
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const data = await api.put('/auth/profile', profileData);
    return data.user;
  },

  // Change password
  changePassword: async (passwordData) => {
    await api.put('/auth/password', passwordData);
    return { success: true };
  },

  // Logout user
  logout: async () => {
    await api.post('/auth/logout');
    return { success: true };
  },

  // Request password reset
  forgotPassword: async (email) => {
    await api.post('/auth/forgot-password', { email });
    return { success: true };
  },

  // Reset password
  resetPassword: async (resetData) => {
    await api.post('/auth/reset-password', resetData);
    return { success: true };
  },
};
