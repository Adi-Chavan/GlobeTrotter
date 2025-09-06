import { api } from './api.js';

export const tripService = {
  // Get all trips for current user
  getMyTrips: async () => {
    const data = await api.get('/trips/my');
    return data.trips;
  },

  // Get public trips
  getPublicTrips: async (page = 1, limit = 10) => {
    const data = await api.get(`/trips/public?page=${page}&limit=${limit}`);
    return data;
  },

  // Get trip by ID
  getTripById: async (tripId) => {
    const data = await api.get(`/trips/${tripId}`);
    return data.trip; // Extract just the trip data
  },

  // Create new trip
  createTrip: async (tripData) => {
    const data = await api.post('/trips', tripData);
    return data.trip;
  },

  // Update trip
  updateTrip: async (tripId, tripData) => {
    const data = await api.put(`/trips/${tripId}`, tripData);
    return data.trip;
  },

  // Delete trip
  deleteTrip: async (tripId) => {
    const data = await api.delete(`/trips/${tripId}`);
    return data;
  },

  // Get trip stops
  getTripStops: async (tripId) => {
    const data = await api.get(`/trips/${tripId}/stops`);
    return data.stops;
  },

  // Add stop to trip
  addStop: async (tripId, stopData) => {
    const data = await api.post(`/trips/${tripId}/stops`, stopData);
    return data.stop;
  },

  // Update trip stop
  updateStop: async (tripId, stopId, stopData) => {
    const data = await api.put(`/trips/${tripId}/stops/${stopId}`, stopData);
    return data.stop;
  },

  // Delete trip stop
  deleteStop: async (tripId, stopId) => {
    const data = await api.delete(`/trips/${tripId}/stops/${stopId}`);
    return data;
  },

  // Add place to stop
  addPlace: async (tripId, stopId, placeData) => {
    const data = await api.post(`/trips/${tripId}/stops/${stopId}/places`, placeData);
    return data.place;
  },

  // Update place
  updatePlace: async (tripId, stopId, placeId, placeData) => {
    const data = await api.put(`/trips/${tripId}/stops/${stopId}/places/${placeId}`, placeData);
    return data.place;
  },

  // Delete place
  deletePlace: async (tripId, stopId, placeId) => {
    const data = await api.delete(`/trips/${tripId}/stops/${stopId}/places/${placeId}`);
    return data;
  },

  // Add activity to place
  addActivity: async (tripId, stopId, placeId, activityData) => {
    const data = await api.post(`/trips/${tripId}/stops/${stopId}/places/${placeId}/activities`, activityData);
    return data.activity;
  },

  // Update activity
  updateActivity: async (tripId, stopId, placeId, activityId, activityData) => {
    const data = await api.put(`/trips/${tripId}/stops/${stopId}/places/${placeId}/activities/${activityId}`, activityData);
    return data.activity;
  },

  // Delete activity
  deleteActivity: async (tripId, stopId, placeId, activityId) => {
    const data = await api.delete(`/trips/${tripId}/stops/${stopId}/places/${placeId}/activities/${activityId}`);
    return data;
  },
};
