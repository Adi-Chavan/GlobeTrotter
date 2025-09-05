import express from 'express';
import * as tripController from '../controllers/tripController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   GET /api/trips
// @desc    Get all trips (public and user's own)
// @access  Private
router.get('/', authMiddleware, tripController.getTrips);

// @route   GET /api/trips/public
// @desc    Get all public trips
// @access  Public
router.get('/public', tripController.getPublicTrips);

// @route   GET /api/trips/my
// @desc    Get current user's trips
// @access  Private
router.get('/my', authMiddleware, tripController.getMyTrips);

// @route   GET /api/trips/:id
// @desc    Get trip by ID
// @access  Public/Private (depends on trip visibility)
router.get('/:id', tripController.getTripById);

// @route   POST /api/trips
// @desc    Create a new trip
// @access  Private
router.post('/', authMiddleware, tripController.createTrip);

// @route   PUT /api/trips/:id
// @desc    Update trip
// @access  Private (only trip owner)
router.put('/:id', authMiddleware, tripController.updateTrip);

// @route   DELETE /api/trips/:id
// @desc    Delete trip
// @access  Private (only trip owner)
router.delete('/:id', authMiddleware, tripController.deleteTrip);

// @route   GET /api/trips/:id/stops
// @desc    Get all stops for a trip
// @access  Public/Private
router.get('/:id/stops', tripController.getTripStops);

// @route   POST /api/trips/:id/stops
// @desc    Add a stop to a trip
// @access  Private (only trip owner)
router.post('/:id/stops', authMiddleware, tripController.addStop);

// @route   PUT /api/trips/:id/stops/:stopId
// @desc    Update a trip stop
// @access  Private (only trip owner)
router.put('/:id/stops/:stopId', authMiddleware, tripController.updateStop);

// @route   DELETE /api/trips/:id/stops/:stopId
// @desc    Delete a trip stop
// @access  Private (only trip owner)
router.delete('/:id/stops/:stopId', authMiddleware, tripController.deleteStop);

export default router;
