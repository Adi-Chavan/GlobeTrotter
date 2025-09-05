import mongoose from 'mongoose';

const communityMessageSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: true,
        trim: true
    }
}, {
    timestamps: true
});

// Add indexes for better query performance
communityMessageSchema.index({ userId: 1 });
communityMessageSchema.index({ createdAt: -1 });

export default mongoose.model('CommunityMessage', communityMessageSchema);
