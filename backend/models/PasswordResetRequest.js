import mongoose from 'mongoose';

const passwordResetRequestSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    otpHash: {
        type: String,
        required: true
    },
    expiresAt: {
        type: Date,
        required: true
    },
    attempts: {
        type: Number,
        default: 0
    },
    used: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Add indexes for better query performance
passwordResetRequestSchema.index({ userId: 1 });
passwordResetRequestSchema.index({ expiresAt: 1 });
passwordResetRequestSchema.index({ used: 1 });

export default mongoose.model('PasswordResetRequest', passwordResetRequestSchema);
