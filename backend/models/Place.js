import mongoose from 'mongoose';

const placeSchema = new mongoose.Schema({
    tripStopId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TripStop',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    latitude: {
        type: mongoose.Schema.Types.Decimal128,
        default: null
    },
    longitude: {
        type: mongoose.Schema.Types.Decimal128,
        default: null
    }
}, {
    timestamps: true
});

// Add index for better query performance
placeSchema.index({ tripStopId: 1 });

export default mongoose.model('Place', placeSchema);
