import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const usePublicTrips = (filters = {}) => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });

  const fetchPublicTrips = async (currentFilters = {}, page = 1) => {
    try {
      setLoading(true);
      setError(null);

      // Build query parameters
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', 20);

      // Add filters to query params
      Object.entries(currentFilters).forEach(([key, value]) => {
        if (value && value.trim() !== '') {
          params.append(key, value.trim());
        }
      });

      console.log('Fetching trips from:', `${API_BASE_URL}/trips/public?${params}`);
      const response = await axios.get(`${API_BASE_URL}/trips/public?${params}`);
      console.log('API Response:', response.data);
      
      setTrips(response.data.trips);
      setPagination(response.data.pagination);
      
    } catch (err) {
      console.error('Error fetching public trips:', err);
      setError(err.response?.data?.message || 'Failed to fetch trips');
      setTrips([]);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchPublicTrips(filters);
  }, []);

  // Function to apply new filters
  const applyFilters = (newFilters) => {
    fetchPublicTrips(newFilters, 1);
  };

  // Function to load specific page
  const loadPage = (page) => {
    fetchPublicTrips(filters, page);
  };

  // Function to refresh trips
  const refresh = () => {
    fetchPublicTrips(filters, pagination.page);
  };

  return {
    trips,
    loading,
    error,
    pagination,
    applyFilters,
    loadPage,
    refresh
  };
};

export const useFavoriteTrip = () => {
  const [loading, setLoading] = useState(false);

  const toggleFavorite = async (tripId) => {
    try {
      setLoading(true);
      // TODO: Implement favorite/unfavorite functionality
      // const response = await axios.post(`${API_BASE_URL}/trips/${tripId}/favorite`);
      console.log('Toggle favorite for trip:', tripId);
      return true;
    } catch (err) {
      console.error('Error toggling favorite:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { toggleFavorite, loading };
};
