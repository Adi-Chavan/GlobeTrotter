import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema({
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 120
    },
    description: {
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
    budget: {
        type: mongoose.Schema.Types.Decimal128,
        default: null
    },
    isPublic: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Add indexes for better query performance
tripSchema.index({ ownerId: 1 });
tripSchema.index({ isPublic: 1 });

export default mongoose.model('Trip', tripSchema);
