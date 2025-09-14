import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
    placeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Place',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 150
    },
    description: {
        type: String,
        trim: true,
        maxlength: 1000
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
    durationMinutes: {
        type: Number,
        min: 0
    },
    estimatedCostRupees: {
        type: Number,
        min: 0,
        default: 0
    },
    currency: {
        type: String,
        default: 'INR',
        enum: ['USD', 'EUR', 'INR', 'GBP', 'JPY', 'CAD', 'AUD']
    },
    status: {
        type: String,
        enum: ['planned', 'done', 'cancelled'],
        default: 'planned'
    },
    
    // Legacy fields for backward compatibility
    name: {
        type: String,
        get: function() { return this.title; },
        set: function(value) { this.title = value; }
    },
    cost: {
        type: Number,
        get: function() { return this.estimatedCostRupees; },
        set: function(value) { this.estimatedCostRupees = value || 0; }
    },
    duration: {
        type: String,
        trim: true
    },
    scheduledTime: {
        type: Date,
        get: function() { return this.startTime; },
        set: function(value) { this.startTime = value; }
    },
    category: {
        type: String,
        trim: true
    },
    expense: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0
    }
}, {
    timestamps: true
});

// Pre-save middleware to compute duration
activitySchema.pre('save', function(next) {
    if (this.startTime && this.endTime && this.isModified('startTime') || this.isModified('endTime')) {
        this.durationMinutes = Math.round((this.endTime - this.startTime) / (1000 * 60));
    }
    next();
});

// Pre-save validation to ensure activity times are within place times
activitySchema.pre('save', async function(next) {
    if (this.isModified('startTime') || this.isModified('endTime') || this.isModified('placeId')) {
        try {
            const Place = mongoose.model('Place');
            const place = await Place.findById(this.placeId);
            
            if (place) {
                if (this.startTime < place.startTime || this.endTime > place.endTime) {
                    throw new Error('Activity times must be within place time range');
                }
            }
        } catch (error) {
            return next(error);
        }
    }
    next();
});

// Add index for better query performance
activitySchema.index({ placeId: 1 });
activitySchema.index({ placeId: 1, startTime: 1 });
activitySchema.index({ status: 1 });

export default mongoose.model('Activity', activitySchema);
