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
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    expense: {
        type: mongoose.Schema.Types.Decimal128,
        required: true,
        default: 0
    },
    startTime: {
        type: Date,
        required: true
    },
    endTime: {
        type: Date,
        required: true
    }
}, {
    timestamps: true
});

// Add index for better query performance
activitySchema.index({ placeId: 1 });

export default mongoose.model('Activity', activitySchema);
