import { useState } from 'react';
import { useSetAtom, useAtomValue } from 'jotai';
import { authService } from '../lib/auth.service.js';
import { setAuthStateAtom, clearAuthStateAtom, accessTokenAtom } from '../lib/auth.atoms.js';

// Custom hook for login
export const useLogin = () => {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(null);
  const setAuthState = useSetAtom(setAuthStateAtom);

  const mutateAsync = async (credentials) => {
    try {
      setIsPending(true);
      setError(null);
      
      const result = await authService.login(credentials);
      
      // Update auth state
      setAuthState({
        token: result.accessToken,
        user: result.user,
      });
      
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setIsPending(false);
    }
  };

  return {
    mutateAsync,
    isPending,
    error,
  };
};

// Custom hook for signup
export const useSignup = () => {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(null);
  const setAuthState = useSetAtom(setAuthStateAtom);

  const mutateAsync = async (userData) => {
    try {
      setIsPending(true);
      setError(null);
      
      const result = await authService.register(userData);
      
      // Update auth state
      setAuthState({
        token: result.accessToken,
        user: result.user,
      });
      
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setIsPending(false);
    }
  };

  return {
    mutateAsync,
    isPending,
    error,
  };
};

// Custom hook for logout
export const useLogout = () => {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(null);
  const clearAuthState = useSetAtom(clearAuthStateAtom);

  const mutateAsync = async () => {
    try {
      setIsPending(true);
      setError(null);
      
      await authService.logout();
      
      // Clear auth state
      clearAuthState();
      
      return { success: true };
    } catch (err) {
      // Even if API call fails, clear local state
      clearAuthState();
      setError(err);
      throw err;
    } finally {
      setIsPending(false);
    }
  };

  return {
    mutateAsync,
    isPending,
    error,
  };
};

// Custom hook for getting current user
export const useGetMe = () => {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const refetch = async () => {
    try {
      setIsPending(true);
      setError(null);
      
      const user = await authService.getMe();
      setData(user);
      
      return user;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setIsPending(false);
    }
  };

  return {
    data,
    isPending,
    error,
    refetch,
  };
};

// Custom hook for updating profile
export const useUpdateProfile = () => {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(null);
  const setAuthState = useSetAtom(setAuthStateAtom);
  const currentToken = useAtomValue(accessTokenAtom);

  const mutateAsync = async (profileData) => {
    try {
      setIsPending(true);
      setError(null);
      
      const updatedUser = await authService.updateProfile(profileData);
      
      // Update user in auth state while preserving the token
      setAuthState({
        token: currentToken,
        user: updatedUser,
      });
      
      return updatedUser;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setIsPending(false);
    }
  };

  return {
    mutateAsync,
    isPending,
    error,
  };
};

// Custom hook for changing password
export const useChangePassword = () => {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(null);

  const mutateAsync = async (passwordData) => {
    try {
      setIsPending(true);
      setError(null);
      
      const result = await authService.changePassword(passwordData);
      
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setIsPending(false);
    }
  };

  return {
    mutateAsync,
    isPending,
    error,
  };
};
