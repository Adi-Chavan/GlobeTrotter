import { useState, useEffect } from 'react';
import { tripService } from '../lib/trip.service.js';

// Hook for creating a new trip
export const useCreateTrip = () => {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(null);

  const mutateAsync = async (tripData) => {
    try {
      setIsPending(true);
      setError(null);
      const trip = await tripService.createTrip(tripData);
      return trip;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setIsPending(false);
    }
  };

  return { mutateAsync, isPending, error };
};

// Hook for getting user's trips
export const useMyTrips = () => {
  const [data, setData] = useState([]);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(null);

  const refetch = async () => {
    try {
      setIsPending(true);
      setError(null);
      console.log('Fetching trips...'); // Debug log
      const trips = await tripService.getMyTrips();
      console.log('Trips fetched successfully:', trips); // Debug log
      setData(trips);
      return trips;
    } catch (err) {
      console.error('Fetch trips error:', err); // Debug log
      setError(err.message || 'Failed to fetch trips');
      throw err;
    } finally {
      setIsPending(false);
    }
  };

  return { data, isPending, error, refetch };
};

// Hook for getting trip by ID
export const useTripById = (tripId) => {
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!tripId) return;

    const fetchTrip = async () => {
      try {
        setLoading(true);
        setError(null);
        const tripData = await tripService.getTripById(tripId);
        console.log('Trip data received:', tripData); // Debug log
        console.log('Start date:', tripData?.startDate); // Debug log
        console.log('End date:', tripData?.endDate); // Debug log
        setTrip(tripData);
      } catch (err) {
        console.error('Fetch trip error:', err);
        setError(err.response?.data?.message || 'Failed to fetch trip');
      } finally {
        setLoading(false);
      }
    };

    fetchTrip();
  }, [tripId]);

  return { trip, loading, error };
};

// Hook for getting trip stops
export const useTripStops = (tripId) => {
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStops = async () => {
    if (!tripId) return;
    
    try {
      setLoading(true);
      setError(null);
      const stopsData = await tripService.getTripStops(tripId);
      setStops(stopsData);
    } catch (err) {
      console.error('Fetch stops error:', err);
      setError(err.response?.data?.message || 'Failed to fetch stops');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStops();
  }, [tripId]);

  const refetch = () => fetchStops();

  return { stops, loading, error, refetch };
};

// Hook for adding a trip stop
export const useAddTripStop = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const addStop = async (tripId, stopData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await tripService.addStop(tripId, stopData);
      return response;
    } catch (err) {
      console.error('Add stop error:', err);
      setError(err.response?.data?.message || 'Failed to add stop');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { addStop, loading, error };
};

// Hook for updating trip
export const useUpdateTrip = () => {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(null);

  const mutateAsync = async ({ tripId, tripData }) => {
    try {
      setIsPending(true);
      setError(null);
      const trip = await tripService.updateTrip(tripId, tripData);
      return trip;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setIsPending(false);
    }
  };

  return { mutateAsync, isPending, error };
};

// Hook for deleting trip
export const useDeleteTrip = () => {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(null);

  const mutateAsync = async (tripId) => {
    try {
      setIsPending(true);
      setError(null);
      const result = await tripService.deleteTrip(tripId);
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setIsPending(false);
    }
  };

  return { mutateAsync, isPending, error };
};

// Hook to delete a trip stop
export const useDeleteTripStop = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const deleteStop = async (tripId, stopId) => {
    try {
      setLoading(true);
      setError(null);
      
      await tripService.deleteStop(tripId, stopId);
    } catch (err) {
      console.error('Delete stop error:', err);
      setError(err.response?.data?.message || 'Failed to delete stop');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { deleteStop, loading, error };
};

// Hook to add a place to a stop
export const useAddPlace = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const addPlace = async (tripId, stopId, placeData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await tripService.addPlace(tripId, stopId, placeData);
      return response;
    } catch (err) {
      console.error('Add place error:', err);
      setError(err.response?.data?.message || 'Failed to add place');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { addPlace, loading, error };
};

// Hook to delete a place
export const useDeletePlace = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const deletePlace = async (tripId, stopId, placeId) => {
    try {
      setLoading(true);
      setError(null);
      
      await tripService.deletePlace(tripId, stopId, placeId);
    } catch (err) {
      console.error('Delete place error:', err);
      setError(err.response?.data?.message || 'Failed to delete place');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { deletePlace, loading, error };
};

// Hook to add an activity to a place
export const useAddActivity = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const addActivity = async (tripId, stopId, placeId, activityData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await tripService.addActivity(tripId, stopId, placeId, activityData);
      return response;
    } catch (err) {
      console.error('Add activity error:', err);
      setError(err.response?.data?.message || 'Failed to add activity');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { addActivity, loading, error };
};

// Hook to delete an activity
export const useDeleteActivity = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const deleteActivity = async (tripId, stopId, placeId, activityId) => {
    try {
      setLoading(true);
      setError(null);
      
      await tripService.deleteActivity(tripId, stopId, placeId, activityId);
    } catch (err) {
      console.error('Delete activity error:', err);
      setError(err.response?.data?.message || 'Failed to delete activity');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { deleteActivity, loading, error };
};
