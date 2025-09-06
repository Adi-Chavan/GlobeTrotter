import mongoose from 'mongoose';

const placeSchema = new mongoose.Schema({
    stopId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TripStop',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    address: {
        type: String,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    category: {
        type: String,
        trim: true
    },
    visitTime: {
        type: String,
        trim: true
    },
    rating: {
        type: Number,
        min: 1,
        max: 5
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
    }],
    // Legacy field for backward compatibility
    tripStopId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TripStop'
    }
}, {
    timestamps: true
});

// Add index for better query performance
placeSchema.index({ stopId: 1 });
placeSchema.index({ tripStopId: 1 }); // Legacy index

export default mongoose.model('Place', placeSchema);
