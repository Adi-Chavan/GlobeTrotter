import Trip from '../models/Trip.js';
import TripStop from '../models/Stop.js';
import Place from '../models/Place.js';
import Activity from '../models/Activity.js';

// @desc    Get all trips with filtering and pagination
// @route   GET /api/trips
// @access  Private
const getTrips = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const filter = {};
        if (req.query.status) filter.status = req.query.status;
        if (req.query.tags) filter.tags = { $in: req.query.tags.split(',') };

        const trips = await Trip.find(filter)
            .populate('ownerId', 'name email phoneNumber city country')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Trip.countDocuments(filter);

        res.json({
            trips,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get all public trips
// @route   GET /api/trips/public
// @access  Public
const getPublicTrips = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const trips = await Trip.find({ isPublic: true })
            .populate('ownerId', 'name email phoneNumber city country')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Trip.countDocuments({ isPublic: true });

        res.json({
            trips,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get current user's trips
// @route   GET /api/trips/my
// @access  Private
const getMyTrips = async (req, res) => {
    try {
        const trips = await Trip.find({ ownerId: req.user.id })
            .sort({ createdAt: -1 });

        res.json({ trips });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get trip by ID
// @route   GET /api/trips/:id
// @access  Public/Private
const getTripById = async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id)
            .populate('ownerId', 'name email phoneNumber city country');

        if (!trip) {
            return res.status(404).json({ message: 'Trip not found' });
        }

        // Get trip stops
        const tripStops = await TripStop.find({ tripId: req.params.id });

        res.json({ trip, tripStops });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Create a new trip
// @route   POST /api/trips
// @access  Private
const createTrip = async (req, res) => {
    try {
        const tripData = {
            ...req.body,
            ownerId: req.user.id
        };

        const trip = new Trip(tripData);
        await trip.save();

        await trip.populate('ownerId', 'name email phoneNumber city country');

        res.status(201).json({ message: 'Trip created successfully', trip });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update trip
// @route   PUT /api/trips/:id
// @access  Private
const updateTrip = async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id);

        if (!trip) {
            return res.status(404).json({ message: 'Trip not found' });
        }

        // Check if user owns the trip
        if (trip.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to update this trip' });
        }

        const updatedTrip = await Trip.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('ownerId', 'name email phoneNumber city country');

        res.json({ message: 'Trip updated successfully', trip: updatedTrip });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete trip
// @route   DELETE /api/trips/:id
// @access  Private
const deleteTrip = async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id);

        if (!trip) {
            return res.status(404).json({ message: 'Trip not found' });
        }

        // Check if user owns the trip
        if (trip.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to delete this trip' });
        }

        // Delete associated stops and activities
        const tripStops = await TripStop.find({ tripId: req.params.id });
        const tripStopIds = tripStops.map(stop => stop._id);
        
        // Delete places and activities
        const places = await Place.find({ tripStopId: { $in: tripStopIds } });
        const placeIds = places.map(place => place._id);
        
        await Activity.deleteMany({ placeId: { $in: placeIds } });
        await Place.deleteMany({ tripStopId: { $in: tripStopIds } });
        await TripStop.deleteMany({ tripId: req.params.id });

        await Trip.findByIdAndDelete(req.params.id);

        res.json({ message: 'Trip deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get all stops for a trip
// @route   GET /api/trips/:id/stops
// @access  Public/Private
const getTripStops = async (req, res) => {
    try {
        const stops = await TripStop.find({ tripId: req.params.id })
            .sort({ startDate: 1 });

        // Get places for each stop
        const stopsWithPlaces = await Promise.all(
            stops.map(async (stop) => {
                const places = await Place.find({ tripStopId: stop._id });
                return { ...stop.toObject(), places };
            })
        );

        res.json({ stops: stopsWithPlaces });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Add a stop to a trip
// @route   POST /api/trips/:id/stops
// @access  Private
const addStop = async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id);

        if (!trip) {
            return res.status(404).json({ message: 'Trip not found' });
        }

        // Check if user owns the trip
        if (trip.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to modify this trip' });
        }

        const stopData = {
            ...req.body,
            tripId: req.params.id
        };

        const stop = new TripStop(stopData);
        await stop.save();

        res.status(201).json({ message: 'Stop added successfully', stop });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update a trip stop
// @route   PUT /api/trips/:id/stops/:stopId
// @access  Private
const updateStop = async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id);
        
        if (!trip) {
            return res.status(404).json({ message: 'Trip not found' });
        }

        // Check if user owns the trip
        if (trip.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to modify this trip' });
        }

        const stop = await TripStop.findByIdAndUpdate(
            req.params.stopId,
            req.body,
            { new: true, runValidators: true }
        );

        if (!stop) {
            return res.status(404).json({ message: 'Stop not found' });
        }

        res.json({ message: 'Stop updated successfully', stop });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete a trip stop
// @route   DELETE /api/trips/:id/stops/:stopId
// @access  Private
const deleteStop = async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id);
        
        if (!trip) {
            return res.status(404).json({ message: 'Trip not found' });
        }

        // Check if user owns the trip
        if (trip.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to modify this trip' });
        }

        // Delete associated places and activities
        const places = await Place.find({ tripStopId: req.params.stopId });
        const placeIds = places.map(place => place._id);
        
        await Activity.deleteMany({ placeId: { $in: placeIds } });
        await Place.deleteMany({ tripStopId: req.params.stopId });
        await TripStop.findByIdAndDelete(req.params.stopId);

        res.json({ message: 'Stop deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export {
    getTrips,
    getPublicTrips,
    getMyTrips,
    getTripById,
    createTrip,
    updateTrip,
    deleteTrip,
    getTripStops,
    addStop,
    updateStop,
    deleteStop
};
