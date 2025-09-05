import mongoose from 'mongoose';

const tripStopSchema = new mongoose.Schema({
    tripId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trip',
        required: true
    },
    cityId: {
        type: Number,
        default: null
    },
    city: {
        type: String,
        trim: true
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    notes: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
});

// Add index for better query performance
tripStopSchema.index({ tripId: 1 });

export default mongoose.model('TripStop', tripStopSchema);
