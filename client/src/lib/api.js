const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const createApiClient = () => {
  const makeRequest = async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Add auth token if available
    const token = getStoredToken();
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, config);
      
      // Handle different content types
      const contentType = response.headers.get('content-type');
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        throw new ApiError(
          data?.message || `HTTP ${response.status}`,
          response.status,
          data
        );
      }

      return data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      
      // Network or other errors
      throw new ApiError(
        error.message || 'Network error occurred',
        0,
        null
      );
    }
  };

  const get = (endpoint, options = {}) => 
    makeRequest(endpoint, { method: 'GET', ...options });

  const post = (endpoint, data, options = {}) =>
    makeRequest(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      ...options,
    });

  const put = (endpoint, data, options = {}) =>
    makeRequest(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
      ...options,
    });

  const del = (endpoint, options = {}) =>
    makeRequest(endpoint, { method: 'DELETE', ...options });

  return { get, post, put, delete: del, makeRequest };
};

// Helper function to get stored token
const getStoredToken = () => {
  if (typeof document !== 'undefined') {
    const cookies = document.cookie.split(';');
    const tokenCookie = cookies.find(cookie => 
      cookie.trim().startsWith('accessToken=')
    );
    return tokenCookie ? tokenCookie.split('=')[1] : null;
  }
  return null;
};

export const api = createApiClient();
export { ApiError };
