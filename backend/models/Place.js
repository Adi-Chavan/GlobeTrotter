import mongoose from 'mongoose';

const placeSchema = new mongoose.Schema({
    tripStopId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TripStop',
        required: true
    },
    placeName: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 150
    },
    address: {
        type: String,
        trim: true,
        maxlength: 300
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
    startTime: {
        type: Date,
        required: true,
        validate: {
            validator: function(value) {
                return value instanceof Date && !isNaN(value);
            },
            message: 'Start time must be a valid date'
        }
    },
    endTime: {
        type: Date,
        required: true,
        validate: {
            validator: function(value) {
                return value instanceof Date && !isNaN(value) && value >= this.startTime;
            },
            message: 'End time must be greater than or equal to start time'
        }
    },
    notes: {
        type: String,
        trim: true,
        maxlength: 500
    },
    
    // Legacy fields for backward compatibility
    stopId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TripStop',
        get: function() { return this.tripStopId; },
        set: function(value) { this.tripStopId = value; }
    },
    name: {
        type: String,
        get: function() { return this.placeName; },
        set: function(value) { this.placeName = value; }
    },
    description: {
        type: String,
        get: function() { return this.notes; },
        set: function(value) { this.notes = value; }
    },
    latitude: {
        type: mongoose.Schema.Types.Decimal128,
        default: null
    },
    longitude: {
        type: mongoose.Schema.Types.Decimal128,
        default: null
    },
    activities: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Activity'
    }]
}, {
    timestamps: true
});

// Pre-save validation to ensure place times are within stop dates
placeSchema.pre('save', async function(next) {
    if (this.isModified('startTime') || this.isModified('endTime') || this.isModified('tripStopId')) {
        try {
            const TripStop = mongoose.model('TripStop');
            const stop = await TripStop.findById(this.tripStopId);
            
            if (stop) {
                const stopStart = new Date(stop.startDate);
                const stopEnd = new Date(stop.endDate);
                stopEnd.setHours(23, 59, 59, 999); // End of day
                
                if (this.startTime < stopStart || this.endTime > stopEnd) {
                    throw new Error('Place times must be within stop date range');
                }
            }
        } catch (error) {
            return next(error);
        }
    }
    next();
});

// Add indexes for better query performance
placeSchema.index({ tripStopId: 1 });
placeSchema.index({ tripStopId: 1, startTime: 1 });
placeSchema.index({ stopId: 1 }); // Legacy index

export default mongoose.model('Place', placeSchema);
