import mongoose from 'mongoose';

const tripStopSchema = new mongoose.Schema({
    tripId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trip',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    location: {
        type: String,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    arrivalDate: {
        type: Date
    },
    departureDate: {
        type: Date
    },
    order: {
        type: Number,
        default: 1
    },
    // Legacy fields for backward compatibility
    cityId: {
        type: Number,
        default: null
    },
    city: {
        type: String,
        trim: true
    },
    startDate: {
        type: Date
    },
    endDate: {
        type: Date
    },
    notes: {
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

// Add index for better query performance
tripStopSchema.index({ tripId: 1 });
tripStopSchema.index({ tripId: 1, order: 1 });

export default mongoose.model('TripStop', tripStopSchema);
