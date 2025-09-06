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

        // Calculate spent amount for each trip
        const tripsWithSpent = await Promise.all(
            trips.map(async (trip) => {
                // Get all stops for this trip
                const stops = await TripStop.find({ tripId: trip._id });
                
                // Get all places for these stops
                const stopIds = stops.map(stop => stop._id);
                const places = await Place.find({ 
                    $or: [
                        { stopId: { $in: stopIds } },
                        { tripStopId: { $in: stopIds } }
                    ]
                });
                
                // Get all activities for these places
                const placeIds = places.map(place => place._id);
                const activities = await Activity.find({ placeId: { $in: placeIds } });
                
                // Calculate total spent
                const totalSpent = activities.reduce((sum, activity) => {
                    const cost = parseFloat(activity.cost) || 0;
                    return sum + cost;
                }, 0);
                
                return {
                    ...trip.toObject(),
                    totalSpent: totalSpent
                };
            })
        );

        res.json({ trips: tripsWithSpent });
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
            .sort({ order: 1, createdAt: 1 });

        // Get places and activities for each stop
        const stopsWithPlaces = await Promise.all(
            stops.map(async (stop) => {
                // Find places using both old and new field names
                const places = await Place.find({ 
                    $or: [
                        { stopId: stop._id },
                        { tripStopId: stop._id }
                    ]
                });
                
                // Get activities for each place
                const placesWithActivities = await Promise.all(
                    places.map(async (place) => {
                        const activities = await Activity.find({ placeId: place._id });
                        return { ...place.toObject(), activities };
                    })
                );
                
                return { ...stop.toObject(), places: placesWithActivities };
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

// @desc    Add a place to a stop
// @route   POST /api/trips/:id/stops/:stopId/places
// @access  Private
const addPlace = async (req, res) => {
    try {
        const { id: tripId, stopId } = req.params;
        
        // Verify trip exists and user owns it
        const trip = await Trip.findById(tripId);
        if (!trip) {
            return res.status(404).json({ message: 'Trip not found' });
        }
        if (trip.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to modify this trip' });
        }

        // Verify stop exists
        const stop = await TripStop.findById(stopId);
        if (!stop || stop.tripId.toString() !== tripId) {
            return res.status(404).json({ message: 'Stop not found' });
        }

        const placeData = {
            ...req.body,
            stopId: stopId
        };

        const place = new Place(placeData);
        await place.save();

        res.status(201).json({ message: 'Place added successfully', place });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update a place
// @route   PUT /api/trips/:id/stops/:stopId/places/:placeId
// @access  Private
const updatePlace = async (req, res) => {
    try {
        const { id: tripId, stopId, placeId } = req.params;
        
        // Verify trip ownership
        const trip = await Trip.findById(tripId);
        if (!trip || trip.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to modify this trip' });
        }

        const place = await Place.findByIdAndUpdate(
            placeId,
            req.body,
            { new: true, runValidators: true }
        );

        if (!place) {
            return res.status(404).json({ message: 'Place not found' });
        }

        res.json({ message: 'Place updated successfully', place });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete a place
// @route   DELETE /api/trips/:id/stops/:stopId/places/:placeId
// @access  Private
const deletePlace = async (req, res) => {
    try {
        const { id: tripId, placeId } = req.params;
        
        // Verify trip ownership
        const trip = await Trip.findById(tripId);
        if (!trip || trip.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to modify this trip' });
        }

        // Delete all activities for this place first
        await Activity.deleteMany({ placeId: placeId });

        // Delete the place
        const place = await Place.findByIdAndDelete(placeId);
        if (!place) {
            return res.status(404).json({ message: 'Place not found' });
        }

        res.json({ message: 'Place deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Add an activity to a place
// @route   POST /api/trips/:id/stops/:stopId/places/:placeId/activities
// @access  Private
const addActivity = async (req, res) => {
    try {
        const { id: tripId, placeId } = req.params;
        
        // Verify trip ownership
        const trip = await Trip.findById(tripId);
        if (!trip || trip.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to modify this trip' });
        }

        // Verify place exists
        const place = await Place.findById(placeId);
        if (!place) {
            return res.status(404).json({ message: 'Place not found' });
        }

        const activityData = {
            ...req.body,
            placeId: placeId
        };

        const activity = new Activity(activityData);
        await activity.save();

        res.status(201).json({ message: 'Activity added successfully', activity });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update an activity
// @route   PUT /api/trips/:id/stops/:stopId/places/:placeId/activities/:activityId
// @access  Private
const updateActivity = async (req, res) => {
    try {
        const { id: tripId, activityId } = req.params;
        
        // Verify trip ownership
        const trip = await Trip.findById(tripId);
        if (!trip || trip.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to modify this trip' });
        }

        const activity = await Activity.findByIdAndUpdate(
            activityId,
            req.body,
            { new: true, runValidators: true }
        );

        if (!activity) {
            return res.status(404).json({ message: 'Activity not found' });
        }

        res.json({ message: 'Activity updated successfully', activity });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete an activity
// @route   DELETE /api/trips/:id/stops/:stopId/places/:placeId/activities/:activityId
// @access  Private
const deleteActivity = async (req, res) => {
    try {
        const { id: tripId, activityId } = req.params;
        
        // Verify trip ownership
        const trip = await Trip.findById(tripId);
        if (!trip || trip.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to modify this trip' });
        }

        const activity = await Activity.findByIdAndDelete(activityId);
        if (!activity) {
            return res.status(404).json({ message: 'Activity not found' });
        }

        res.json({ message: 'Activity deleted successfully' });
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
    deleteStop,
    addPlace,
    updatePlace,
    deletePlace,
    addActivity,
    updateActivity,
    deleteActivity
};
