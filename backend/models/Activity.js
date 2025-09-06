import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
    placeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Place',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    cost: {
        type: Number,
        default: 0
    },
    duration: {
        type: String,
        trim: true
    },
    scheduledTime: {
        type: Date
    },
    category: {
        type: String,
        trim: true
    },
    // Legacy fields for backward compatibility
    title: {
        type: String,
        trim: true
    },
    expense: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0
    },
    startTime: {
        type: Date
    },
    endTime: {
        type: Date
    }
}, {
    timestamps: true
});

// Add index for better query performance
activitySchema.index({ placeId: 1 });

export default mongoose.model('Activity', activitySchema);
