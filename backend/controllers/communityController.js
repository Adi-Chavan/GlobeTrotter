import User from '../models/User.js';
import Trip from '../models/Trip.js';
import CommunityMessage from '../models/Message.js';

// @desc    Get all users for community discovery
// @route   GET /api/community/users
// @access  Private
const getUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const users = await User.find({ _id: { $ne: req.user.id } })
            .select('-passwordHash -email')
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await User.countDocuments({ _id: { $ne: req.user.id } });

        res.json({
            users,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get user profile by ID
// @route   GET /api/community/users/:id
// @access  Public
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-passwordHash -email');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Get user's public trips
        const trips = await Trip.find({ 
            ownerId: req.params.id, 
            isPublic: true 
        }).sort({ createdAt: -1 });

        res.json({ user, trips });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Follow/unfollow a user
// @route   POST /api/community/follow/:id
// @access  Private
const toggleFollow = async (req, res) => {
    try {
        const targetUserId = req.params.id;
        
        if (targetUserId === req.user.id) {
            return res.status(400).json({ message: 'Cannot follow yourself' });
        }

        const targetUser = await User.findById(targetUserId);
        if (!targetUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Note: This is a simplified implementation
        // In a real app, you'd have a separate Follow model or followers/following arrays in User model
        
        res.json({ message: 'Follow toggle functionality not fully implemented' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get user's followers
// @route   GET /api/community/followers/:id
// @access  Public
const getFollowers = async (req, res) => {
    try {
        // Implementation depends on how you structure the follow relationship
        res.json({ followers: [], message: 'Followers functionality not fully implemented' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get users that this user is following
// @route   GET /api/community/following/:id
// @access  Public
const getFollowing = async (req, res) => {
    try {
        // Implementation depends on how you structure the follow relationship
        res.json({ following: [], message: 'Following functionality not fully implemented' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get user's messages
// @route   GET /api/community/messages
// @access  Private
const getMessages = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const messages = await CommunityMessage.find({ userId: req.user.id })
            .populate('userId', 'name email phoneNumber city country')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await CommunityMessage.countDocuments({ userId: req.user.id });

        res.json({
            messages,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Send a message
// @route   POST /api/community/messages
// @access  Private
const sendMessage = async (req, res) => {
    try {
        const { content } = req.body;

        const message = new CommunityMessage({
            userId: req.user.id,
            content
        });

        await message.save();
        
        await message.populate('userId', 'name email phoneNumber city country');

        res.status(201).json({ message: 'Message sent successfully', data: message });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete a message
// @route   DELETE /api/community/messages/:id
// @access  Private
const deleteMessage = async (req, res) => {
    try {
        const message = await CommunityMessage.findById(req.params.id);

        if (!message) {
            return res.status(404).json({ message: 'Message not found' });
        }

        if (message.userId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to delete this message' });
        }

        await CommunityMessage.findByIdAndDelete(req.params.id);

        res.json({ message: 'Message deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get community feed (trips from followed users)
// @route   GET /api/community/feed
// @access  Private
const getCommunityFeed = async (req, res) => {
    try {
        // This would need to be implemented based on your follow system
        // For now, return recent public trips
        const trips = await Trip.find({ isPublic: true })
            .populate('ownerId', 'name email phoneNumber city country')
            .sort({ createdAt: -1 })
            .limit(20);

        res.json({ trips });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get trending trips
// @route   GET /api/community/trending
// @access  Public
const getTrendingTrips = async (req, res) => {
    try {
        const trips = await Trip.find({ isPublic: true })
            .populate('ownerId', 'name email phoneNumber city country')
            .sort({ createdAt: -1 })
            .limit(20);

        res.json({ trips });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Search users and trips
// @route   GET /api/community/search
// @access  Public
const search = async (req, res) => {
    try {
        const { q, type } = req.query;
        
        if (!q) {
            return res.status(400).json({ message: 'Search query required' });
        }

        const searchRegex = new RegExp(q, 'i');
        let results = {};

        if (!type || type === 'users') {
            const users = await User.find({
                $or: [
                    { name: searchRegex },
                    { email: searchRegex },
                    { city: searchRegex },
                    { country: searchRegex }
                ]
            }).select('-passwordHash -email').limit(10);
            
            results.users = users;
        }

        if (!type || type === 'trips') {
            const trips = await Trip.find({
                isPublic: true,
                $or: [
                    { name: searchRegex },
                    { description: searchRegex }
                ]
            })
            .populate('ownerId', 'name email phoneNumber city country')
            .limit(10);
            
            results.trips = trips;
        }

        res.json(results);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export {
    getUsers,
    getUserProfile,
    toggleFollow,
    getFollowers,
    getFollowing,
    getMessages,
    sendMessage,
    deleteMessage,
    getCommunityFeed,
    getTrendingTrips,
    search
};
