import User from '../models/User.js';
import Trip from '../models/Trip.js';
import CommunityMessage from '../models/Message.js';

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalTrips = await Trip.countDocuments();
        const totalMessages = await CommunityMessage.countDocuments();
        const publicTrips = await Trip.countDocuments({ isPublic: true });
        const verifiedUsers = totalUsers; // All users are verified in this schema

        // Get recent registrations (last 30 days)
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const recentUsers = await User.countDocuments({ 
            createdAt: { $gte: thirtyDaysAgo } 
        });
        const recentTrips = await Trip.countDocuments({ 
            createdAt: { $gte: thirtyDaysAgo } 
        });

        // Get most active users
        const mostActiveUsers = await User.aggregate([
            {
                $lookup: {
                    from: 'trips',
                    localField: '_id',
                    foreignField: 'ownerId',
                    as: 'trips'
                }
            },
            {
                $project: {
                    name: 1,
                    email: 1,
                    tripCount: { $size: '$trips' }
                }
            },
            { $sort: { tripCount: -1 } },
            { $limit: 10 }
        ]);

        // Get most popular trips
        const popularTrips = await Trip.find({ isPublic: true })
            .populate('ownerId', 'name email phoneNumber city country')
            .sort({ createdAt: -1 })
            .limit(10);

        res.json({
            stats: {
                totalUsers,
                totalTrips,
                totalMessages,
                publicTrips,
                verifiedUsers,
                recentUsers,
                recentTrips
            },
            mostActiveUsers,
            popularTrips
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get all users with pagination
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const filter = {};
        if (req.query.role) filter.role = req.query.role;
        if (req.query.search) {
            const searchRegex = new RegExp(req.query.search, 'i');
            filter.$or = [
                { name: searchRegex },
                { email: searchRegex },
                { city: searchRegex },
                { country: searchRegex }
            ];
        }

        const users = await User.find(filter)
            .select('-passwordHash')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await User.countDocuments(filter);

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

// @desc    Get user details by ID
// @route   GET /api/admin/users/:id
// @access  Private (Admin only)
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-passwordHash');
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Get user's trips
        const trips = await Trip.find({ ownerId: req.params.id })
            .sort({ createdAt: -1 });

        // Get user's messages
        const messageCount = await CommunityMessage.countDocuments({ userId: req.params.id });

        res.json({ 
            user, 
            trips, 
            stats: {
                tripCount: trips.length,
                messageCount,
                publicTrips: trips.filter(trip => trip.isPublic).length
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update user (ban, verify, change role, etc.)
// @route   PUT /api/admin/users/:id
// @access  Private (Admin only)
const updateUser = async (req, res) => {
    try {
        const { role } = req.body;
        
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { new: true, runValidators: true }
        ).select('-passwordHash');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ message: 'User updated successfully', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete user account
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin only)
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Don't allow deleting other admins
        if (user.role === 'ADMIN') {
            return res.status(403).json({ message: 'Cannot delete admin users' });
        }

        // Delete user's trips and associated data
        await Trip.deleteMany({ ownerId: req.params.id });
        await CommunityMessage.deleteMany({ userId: req.params.id });

        await User.findByIdAndDelete(req.params.id);

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get all trips with pagination
// @route   GET /api/admin/trips
// @access  Private (Admin only)
const getTrips = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const filter = {};
        if (req.query.status) filter.status = req.query.status;
        if (req.query.isPublic !== undefined) filter.isPublic = req.query.isPublic === 'true';
        if (req.query.search) {
            const searchRegex = new RegExp(req.query.search, 'i');
            filter.$or = [
                { name: searchRegex },
                { description: searchRegex }
            ];
        }

        const trips = await Trip.find(filter)
            .populate('ownerId', 'name email phoneNumber city country')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Trip.countDocuments(filter);

        res.json({
            trips,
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

// @desc    Get trip details by ID
// @route   GET /api/admin/trips/:id
// @access  Private (Admin only)
const getTripById = async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id)
            .populate('ownerId', 'name email phoneNumber city country');

        if (!trip) {
            return res.status(404).json({ message: 'Trip not found' });
        }

        res.json({ trip });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update trip (moderate content, feature, etc.)
// @route   PUT /api/admin/trips/:id
// @access  Private (Admin only)
const updateTrip = async (req, res) => {
    try {
        const trip = await Trip.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('ownerId', 'name email phoneNumber city country');

        if (!trip) {
            return res.status(404).json({ message: 'Trip not found' });
        }

        res.json({ message: 'Trip updated successfully', trip });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete trip
// @route   DELETE /api/admin/trips/:id
// @access  Private (Admin only)
const deleteTrip = async (req, res) => {
    try {
        const trip = await Trip.findByIdAndDelete(req.params.id);

        if (!trip) {
            return res.status(404).json({ message: 'Trip not found' });
        }

        res.json({ message: 'Trip deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get content reports
// @route   GET /api/admin/reports
// @access  Private (Admin only)
const getReports = async (req, res) => {
    try {
        // This would require a Report model - placeholder implementation
        res.json({ 
            reports: [], 
            message: 'Reports functionality not implemented yet' 
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Handle content report
// @route   PUT /api/admin/reports/:id
// @access  Private (Admin only)
const handleReport = async (req, res) => {
    try {
        // This would require a Report model - placeholder implementation
        res.json({ message: 'Report handling not implemented yet' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get system logs
// @route   GET /api/admin/logs
// @access  Private (Admin only)
const getSystemLogs = async (req, res) => {
    try {
        // This would require a Log model or file system logs - placeholder implementation
        res.json({ 
            logs: [], 
            message: 'System logs functionality not implemented yet' 
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export {
    getDashboardStats,
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
    getTrips,
    getTripById,
    updateTrip,
    deleteTrip,
    getReports,
    handleReport,
    getSystemLogs
};
