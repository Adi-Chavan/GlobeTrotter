import { body, validationResult } from 'express-validator';
import mongoose from 'mongoose';
import Trip from '../models/Trip.js';
import TripStop from '../models/Stop.js';
import Place from '../models/Place.js';

// Trip validation rules
export const validateTrip = [
    body('title')
        .notEmpty()
        .withMessage('Title is required')
        .isLength({ min: 1, max: 100 })
        .withMessage('Title must be between 1 and 100 characters'),
    
    body('description')
        .optional()
        .isLength({ max: 1000 })
        .withMessage('Description must not exceed 1000 characters'),
    
    body('startDate')
        .isISO8601()
        .withMessage('Start date must be a valid date')
        .custom((value, { req }) => {
            const startDate = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            // Allow past dates for editing existing trips
            if (req.method === 'POST' && startDate < today) {
                throw new Error('Start date must be today or in the future for new trips');
            }
            return true;
        }),
    
    body('endDate')
        .isISO8601()
        .withMessage('End date must be a valid date')
        .custom((value, { req }) => {
            const endDate = new Date(value);
            const startDate = new Date(req.body.startDate);
            
            if (endDate < startDate) {
                throw new Error('End date must be greater than or equal to start date');
            }
            return true;
        }),
    
    body('budgetRupees')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Budget must be a positive number'),
    
    body('currency')
        .optional()
        .isIn(['USD', 'EUR', 'INR', 'GBP', 'JPY', 'CAD', 'AUD'])
        .withMessage('Currency must be a valid ISO 4217 code'),
    
    body('status')
        .optional()
        .isIn(['planned', 'confirmed', 'completed', 'cancelled'])
        .withMessage('Status must be one of: planned, confirmed, completed, cancelled'),
    
    body('coverPhoto')
        .optional()
        .isURL()
        .withMessage('Cover photo must be a valid URL'),
    
    body('tags')
        .optional()
        .isArray()
        .withMessage('Tags must be an array'),
    
    body('tags.*')
        .optional()
        .isString()
        .trim()
        .withMessage('Each tag must be a string')
];

// TripStop validation rules
export const validateTripStop = [
    body('tripId')
        .notEmpty()
        .withMessage('Trip ID is required')
        .custom(value => {
            if (!mongoose.Types.ObjectId.isValid(value)) {
                throw new Error('Trip ID must be a valid ObjectId');
            }
            return true;
        }),
    
    body('stopName')
        .notEmpty()
        .withMessage('Stop name is required')
        .isLength({ min: 1, max: 100 })
        .withMessage('Stop name must be between 1 and 100 characters'),
    
    body('startDate')
        .isISO8601()
        .withMessage('Start date must be a valid date')
        .custom(async (value, { req }) => {
            // Check if the stop's dates are within the trip's date range
            const trip = await Trip.findById(req.body.tripId);
            if (!trip) {
                throw new Error('Trip not found');
            }
            
            const stopStartDate = new Date(value);
            const tripStartDate = new Date(trip.startDate);
            const tripEndDate = new Date(trip.endDate);
            
            if (stopStartDate < tripStartDate || stopStartDate > tripEndDate) {
                throw new Error(`Stop start date must be between trip start date (${trip.startDate.toISOString().split('T')[0]}) and end date (${trip.endDate.toISOString().split('T')[0]})`);
            }
            return true;
        }),
    
    body('endDate')
        .isISO8601()
        .withMessage('End date must be a valid date')
        .custom(async (value, { req }) => {
            const endDate = new Date(value);
            const startDate = new Date(req.body.startDate);
            
            if (endDate < startDate) {
                throw new Error('End date must be greater than or equal to start date');
            }
            
            // Check if the stop's end date is within the trip's date range
            const trip = await Trip.findById(req.body.tripId);
            if (!trip) {
                throw new Error('Trip not found');
            }
            
            const tripStartDate = new Date(trip.startDate);
            const tripEndDate = new Date(trip.endDate);
            
            if (endDate < tripStartDate || endDate > tripEndDate) {
                throw new Error(`Stop end date must be between trip start date (${trip.startDate.toISOString().split('T')[0]}) and end date (${trip.endDate.toISOString().split('T')[0]})`);
            }
            return true;
        }),
    
    body('notes')
        .optional()
        .isLength({ max: 500 })
        .withMessage('Notes must not exceed 500 characters'),
    
    body('location.lat')
        .optional()
        .isFloat({ min: -90, max: 90 })
        .withMessage('Latitude must be between -90 and 90'),
    
    body('location.lng')
        .optional()
        .isFloat({ min: -180, max: 180 })
        .withMessage('Longitude must be between -180 and 180'),
    
    body('order')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Order must be a non-negative integer')
];

// Place validation rules
export const validatePlace = [
    body('tripStopId')
        .notEmpty()
        .withMessage('Trip stop ID is required')
        .custom(value => {
            if (!mongoose.Types.ObjectId.isValid(value)) {
                throw new Error('Trip stop ID must be a valid ObjectId');
            }
            return true;
        }),
    
    body('placeName')
        .notEmpty()
        .withMessage('Place name is required')
        .isLength({ min: 1, max: 150 })
        .withMessage('Place name must be between 1 and 150 characters'),
    
    body('address')
        .optional()
        .isLength({ max: 300 })
        .withMessage('Address must not exceed 300 characters'),
    
    body('startTime')
        .isISO8601()
        .withMessage('Start time must be a valid date')
        .custom(async (value, { req }) => {
            // Check if the place's times are within the stop's date range
            const stop = await TripStop.findById(req.body.tripStopId);
            if (!stop) {
                throw new Error('Trip stop not found');
            }
            
            const placeStartTime = new Date(value);
            const stopStartDate = new Date(stop.startDate);
            const stopEndDate = new Date(stop.endDate);
            
            if (placeStartTime < stopStartDate || placeStartTime > stopEndDate) {
                throw new Error(`Place start time must be between stop start date (${stop.startDate.toISOString().split('T')[0]}) and end date (${stop.endDate.toISOString().split('T')[0]})`);
            }
            return true;
        }),
    
    body('endTime')
        .isISO8601()
        .withMessage('End time must be a valid date')
        .custom(async (value, { req }) => {
            const endTime = new Date(value);
            const startTime = new Date(req.body.startTime);
            
            if (endTime < startTime) {
                throw new Error('End time must be greater than or equal to start time');
            }
            
            // Check if the place's end time is within the stop's date range
            const stop = await TripStop.findById(req.body.tripStopId);
            if (!stop) {
                throw new Error('Trip stop not found');
            }
            
            const stopStartDate = new Date(stop.startDate);
            const stopEndDate = new Date(stop.endDate);
            
            if (endTime < stopStartDate || endTime > stopEndDate) {
                throw new Error(`Place end time must be between stop start date (${stop.startDate.toISOString().split('T')[0]}) and end date (${stop.endDate.toISOString().split('T')[0]})`);
            }
            return true;
        }),
    
    body('notes')
        .optional()
        .isLength({ max: 500 })
        .withMessage('Notes must not exceed 500 characters'),
    
    body('location.lat')
        .optional()
        .isFloat({ min: -90, max: 90 })
        .withMessage('Latitude must be between -90 and 90'),
    
    body('location.lng')
        .optional()
        .isFloat({ min: -180, max: 180 })
        .withMessage('Longitude must be between -180 and 180')
];

// Activity validation rules
export const validateActivity = [
    body('placeId')
        .notEmpty()
        .withMessage('Place ID is required')
        .custom(value => {
            if (!mongoose.Types.ObjectId.isValid(value)) {
                throw new Error('Place ID must be a valid ObjectId');
            }
            return true;
        }),
    
    body('title')
        .notEmpty()
        .withMessage('Title is required')
        .isLength({ min: 1, max: 150 })
        .withMessage('Title must be between 1 and 150 characters'),
    
    body('description')
        .optional()
        .isLength({ max: 1000 })
        .withMessage('Description must not exceed 1000 characters'),
    
    body('startTime')
        .isISO8601()
        .withMessage('Start time must be a valid date')
        .custom(async (value, { req }) => {
            // Check if the activity's times are within the place's time range
            const place = await Place.findById(req.body.placeId);
            if (!place) {
                throw new Error('Place not found');
            }
            
            const activityStartTime = new Date(value);
            const placeStartTime = new Date(place.startTime);
            const placeEndTime = new Date(place.endTime);
            
            if (activityStartTime < placeStartTime || activityStartTime > placeEndTime) {
                throw new Error(`Activity start time must be between place start time (${place.startTime.toISOString().split('T')[0]}) and end time (${place.endTime.toISOString().split('T')[0]})`);
            }
            return true;
        }),
    
    body('endTime')
        .isISO8601()
        .withMessage('End time must be a valid date')
        .custom(async (value, { req }) => {
            const endTime = new Date(value);
            const startTime = new Date(req.body.startTime);
            
            if (endTime < startTime) {
                throw new Error('End time must be greater than or equal to start time');
            }
            
            // Check if the activity's end time is within the place's time range
            const place = await Place.findById(req.body.placeId);
            if (!place) {
                throw new Error('Place not found');
            }
            
            const placeStartTime = new Date(place.startTime);
            const placeEndTime = new Date(place.endTime);
            
            if (endTime < placeStartTime || endTime > placeEndTime) {
                throw new Error(`Activity end time must be between place start time (${place.startTime.toISOString().split('T')[0]}) and end time (${place.endTime.toISOString().split('T')[0]})`);
            }
            return true;
        }),
    
    body('estimatedCostRupees')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Estimated cost must be a positive number'),
    
    body('currency')
        .optional()
        .isIn(['USD', 'EUR', 'INR', 'GBP', 'JPY', 'CAD', 'AUD'])
        .withMessage('Currency must be a valid ISO 4217 code'),
    
    body('status')
        .optional()
        .isIn(['planned', 'done', 'cancelled'])
        .withMessage('Status must be one of: planned, done, cancelled')
];

// Middleware to handle validation errors
export const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: 'Validation failed',
            errors: errors.array()
        });
    }
    next();
};
