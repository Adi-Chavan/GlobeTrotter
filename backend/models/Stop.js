import mongoose from 'mongoose';

const tripStopSchema = new mongoose.Schema({
    tripId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trip',
        required: true
    },
    order: {
        type: Number,
        min: 0
    },
    stopName: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 100
    },
    startDate: {
        type: Date,
        required: true,
        validate: {
            validator: function(value) {
                return value instanceof Date && !isNaN(value);
            },
            message: 'Start date must be a valid date'
        }
    },
    endDate: {
        type: Date,
        required: true,
        validate: {
            validator: function(value) {
                return value instanceof Date && !isNaN(value) && value >= this.startDate;
            },
            message: 'End date must be greater than or equal to start date'
        }
    },
    notes: {
        type: String,
        trim: true,
        maxlength: 500
    },
    location: {
        lat: {
            type: Number,
            min: -90,
            max: 90
        },
        lng: {
            type: Number,
            min: -180,
            max: 180
        }
    },
    
    // Legacy fields for backward compatibility
    name: {
        type: String,
        get: function() { return this.stopName; },
        set: function(value) { this.stopName = value; }
    },
    arrivalDate: {
        type: Date,
        get: function() { return this.startDate; },
        set: function(value) { this.startDate = value; }
    },
    departureDate: {
        type: Date,
        get: function() { return this.endDate; },
        set: function(value) { this.endDate = value; }
    },
    description: {
        type: String,
        get: function() { return this.notes; },
        set: function(value) { this.notes = value; }
    },
    cityId: {
        type: Number,
        default: null
    },
    city: {
        type: String,
        trim: true
    },
    places: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Place'
    }]
}, {
    timestamps: true
});

// Pre-save validation to ensure stop dates are within trip dates
tripStopSchema.pre('save', async function(next) {
    if (this.isModified('startDate') || this.isModified('endDate') || this.isModified('tripId')) {
        try {
            const Trip = mongoose.model('Trip');
            const trip = await Trip.findById(this.tripId);
            
            if (trip) {
                if (this.startDate < trip.startDate || this.endDate > trip.endDate) {
                    throw new Error('Stop dates must be within trip date range');
                }
            }
        } catch (error) {
            return next(error);
        }
    }
    next();
});

// Add indexes for better query performance
tripStopSchema.index({ tripId: 1 });
tripStopSchema.index({ tripId: 1, order: 1 });
tripStopSchema.index({ tripId: 1, startDate: 1 });

export default mongoose.model('TripStop', tripStopSchema);
