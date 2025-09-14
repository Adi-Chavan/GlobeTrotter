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
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        // Build filter object for public trips
        const filter = { isPublic: true, archived: false };

        // Title search (case-insensitive)
        if (req.query.title) {
            filter.title = { $regex: req.query.title, $options: 'i' };
        }

        // Date range filtering
        if (req.query.startDate) {
            filter.startDate = { $gte: new Date(req.query.startDate) };
        }
        if (req.query.endDate) {
            filter.endDate = { $lte: new Date(req.query.endDate) };
        }

        // Budget range filtering
        if (req.query.minBudget || req.query.maxBudget) {
            filter.budgetRupees = {};
            if (req.query.minBudget) {
                filter.budgetRupees.$gte = parseInt(req.query.minBudget);
            }
            if (req.query.maxBudget) {
                filter.budgetRupees.$lte = parseInt(req.query.maxBudget);
            }
        }

        // Status filtering
        if (req.query.status) {
            filter.status = req.query.status;
        }

        // Tags filtering
        if (req.query.tags) {
            const tags = req.query.tags.split(',').map(tag => tag.trim());
            filter.tags = { $in: tags };
        }

        // Base query with populated owner info
        let query = Trip.find(filter)
            .populate('ownerId', 'name email phoneNumber city country')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const trips = await query;
        
        // If owner name filtering is requested, filter the results
        let filteredTrips = trips;
        if (req.query.ownerName) {
            const ownerNameLower = req.query.ownerName.toLowerCase();
            filteredTrips = trips.filter(trip => {
                if (!trip.ownerId) return false;
                const fullName = trip.ownerId.name.toLowerCase();
                return fullName.includes(ownerNameLower);
            });
        }

        // Get total count for pagination (before owner name filtering)
        const total = await Trip.countDocuments(filter);

        // Transform trips to include owner info in a consistent format and fetch stops with places and activities
        const transformedTrips = await Promise.all(filteredTrips.map(async (trip) => {
            // Fetch stops for this trip
            const stops = await TripStop.find({ tripId: trip._id })
                .select('stopName startDate endDate order')
                .sort({ order: 1, startDate: 1 });

            // Fetch places and activities for each stop
            const stopsWithDetails = await Promise.all(stops.map(async (stop) => {
                // Get places for this stop
                const places = await Place.find({ tripStopId: stop._id })
                    .select('placeName address location startTime endTime')
                    .sort({ startTime: 1 });

                // Get activities for each place
                const placesWithActivities = await Promise.all(places.map(async (place) => {
                    const activities = await Activity.find({ placeId: place._id })
                        .select('title description startTime endTime durationMinutes estimatedCostRupees status')
                        .sort({ startTime: 1 });

                    return {
                        _id: place._id,
                        name: place.placeName,
                        address: place.address,
                        location: place.location,
                        startTime: place.startTime,
                        endTime: place.endTime,
                        activities: activities.map(activity => ({
                            _id: activity._id,
                            title: activity.title,
                            description: activity.description,
                            startTime: activity.startTime,
                            endTime: activity.endTime,
                            durationMinutes: activity.durationMinutes,
                            estimatedCost: activity.estimatedCostRupees,
                            status: activity.status
                        }))
                    };
                }));

                return {
                    _id: stop._id,
                    name: stop.stopName,
                    startDate: stop.startDate,
                    endDate: stop.endDate,
                    order: stop.order,
                    places: placesWithActivities
                };
            }));

            const nameParts = trip.ownerId?.name?.split(' ') || ['Unknown', 'User'];
            return {
                ...trip.toObject(),
                owner: {
                    _id: trip.ownerId?._id,
                    firstName: nameParts[0] || '',
                    lastName: nameParts.slice(1).join(' ') || '',
                    email: trip.ownerId?.email || '',
                    city: trip.ownerId?.city || '',
                    country: trip.ownerId?.country || ''
                },
                stops: stopsWithDetails
            };
        }));

        res.json({
            trips: transformedTrips,
            pagination: {
                page,
                limit,
                total: req.query.ownerName ? filteredTrips.length : total,
                pages: Math.ceil((req.query.ownerName ? filteredTrips.length : total) / limit)
            }
        });
    } catch (error) {
        console.error('Error in getPublicTrips:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get current user's trips
// @route   GET /api/trips/my
// @access  Private
const getMyTrips = async (req, res) => {
    try {
        const trips = await Trip.find({ ownerId: req.user.id, archived: false })
            .sort({ createdAt: -1 });

        // Transform trips to include detailed stops, places, and activities data like public trips
        const transformedTrips = await Promise.all(trips.map(async (trip) => {
            // Fetch stops for this trip
            const stops = await TripStop.find({ tripId: trip._id })
                .select('stopName startDate endDate order')
                .sort({ order: 1, startDate: 1 });

            // Fetch places and activities for each stop
            const stopsWithDetails = await Promise.all(stops.map(async (stop) => {
                // Get places for this stop
                const places = await Place.find({ tripStopId: stop._id })
                    .select('placeName address location startTime endTime')
                    .sort({ startTime: 1 });

                // Get activities for each place
                const placesWithActivities = await Promise.all(places.map(async (place) => {
                    const activities = await Activity.find({ placeId: place._id })
                        .select('title description startTime endTime durationMinutes estimatedCostRupees status')
                        .sort({ startTime: 1 });

                    return {
                        _id: place._id,
                        name: place.placeName,
                        address: place.address,
                        location: place.location,
                        startTime: place.startTime,
                        endTime: place.endTime,
                        activities: activities.map(activity => ({
                            _id: activity._id,
                            title: activity.title,
                            description: activity.description,
                            startTime: activity.startTime,
                            endTime: activity.endTime,
                            durationMinutes: activity.durationMinutes,
                            estimatedCost: activity.estimatedCostRupees,
                            status: activity.status
                        }))
                    };
                }));

                return {
                    _id: stop._id,
                    name: stop.stopName,
                    startDate: stop.startDate,
                    endDate: stop.endDate,
                    order: stop.order,
                    places: placesWithActivities
                };
            }));

            // Calculate total estimated cost from all activities
            const totalEstimatedCost = stopsWithDetails.reduce((tripTotal, stop) => {
                return tripTotal + stop.places.reduce((stopTotal, place) => {
                    return stopTotal + place.activities.reduce((placeTotal, activity) => {
                        return placeTotal + (activity.estimatedCost || 0);
                    }, 0);
                }, 0);
            }, 0);

            // Update trip's totalEstimatedCostRupees if different
            if (trip.totalEstimatedCostRupees !== totalEstimatedCost) {
                await Trip.findByIdAndUpdate(trip._id, { 
                    totalEstimatedCostRupees: totalEstimatedCost 
                });
            }

            return {
                _id: trip._id,
                title: trip.title,
                description: trip.description,
                startDate: trip.startDate,
                endDate: trip.endDate,
                budgetRupees: trip.budgetRupees,
                budget: trip.budget, // Keep for backward compatibility
                isPublic: trip.isPublic,
                status: trip.status,
                tags: trip.tags,
                totalEstimatedCost: totalEstimatedCost,
                totalSpent: totalEstimatedCost, // Keep for backward compatibility
                createdAt: trip.createdAt,
                updatedAt: trip.updatedAt,
                stops: stopsWithDetails
            };
        }));

        res.json({ trips: transformedTrips });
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
                // Find places that belong to this specific stop
                // Use tripStopId primarily, fallback to stopId for legacy data
                const places = await Place.find({
                    tripStopId: stop._id
                }).select('placeName address location startTime endTime notes')
                .sort({ startTime: 1 });
                
                // Remove any potential duplicates by _id
                const uniquePlaces = places.filter((place, index, self) => 
                    index === self.findIndex(p => p._id.toString() === place._id.toString())
                );
                
                // Get activities for each place
                const placesWithActivities = await Promise.all(
                    uniquePlaces.map(async (place) => {
                        const activities = await Activity.find({ placeId: place._id })
                            .select('title description startTime endTime durationMinutes estimatedCostRupees status')
                            .sort({ startTime: 1 });
                        return { ...place.toObject(), activities };
                    })
                );
                
                return { ...stop.toObject(), places: placesWithActivities };
            })
        );

        res.json({ stops: stopsWithPlaces });
    } catch (error) {
        console.error('getTripStops error:', error);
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
        console.error('Add stop error:', error);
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
            tripStopId: stopId, // Use tripStopId for new model
            stopId: stopId      // Keep stopId for backward compatibility
        };

        const place = new Place(placeData);
        await place.save();

        res.status(201).json({ message: 'Place added successfully', place });
    } catch (error) {
        console.error('addPlace error:', error);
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
