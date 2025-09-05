import express from 'express';
import * as adminController from '../controllers/adminController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Admin middleware to check if user is admin
const adminMiddleware = (req, res, next) => {
    if (req.user && req.user.role === 'ADMIN') {
        next();
    } else {
        return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }
};

// Apply auth middleware to all admin routes
router.use(authMiddleware);
router.use(adminMiddleware);

// @route   GET /api/admin/stats
// @desc    Get admin dashboard statistics
// @access  Private (Admin only)
router.get('/stats', adminController.getDashboardStats);

// @route   GET /api/admin/users
// @desc    Get all users with pagination
// @access  Private (Admin only)
router.get('/users', adminController.getUsers);

// @route   GET /api/admin/users/:id
// @desc    Get user details by ID
// @access  Private (Admin only)
router.get('/users/:id', adminController.getUserById);

// @route   PUT /api/admin/users/:id
// @desc    Update user (ban, verify, change role, etc.)
// @access  Private (Admin only)
router.put('/users/:id', adminController.updateUser);

// @route   DELETE /api/admin/users/:id
// @desc    Delete user account
// @access  Private (Admin only)
router.delete('/users/:id', adminController.deleteUser);

// @route   GET /api/admin/trips
// @desc    Get all trips with pagination
// @access  Private (Admin only)
router.get('/trips', adminController.getTrips);

// @route   GET /api/admin/trips/:id
// @desc    Get trip details by ID
// @access  Private (Admin only)
router.get('/trips/:id', adminController.getTripById);

// @route   PUT /api/admin/trips/:id
// @desc    Update trip (moderate content, feature, etc.)
// @access  Private (Admin only)
router.put('/trips/:id', adminController.updateTrip);

// @route   DELETE /api/admin/trips/:id
// @desc    Delete trip
// @access  Private (Admin only)
router.delete('/trips/:id', adminController.deleteTrip);

// @route   GET /api/admin/reports
// @desc    Get content reports
// @access  Private (Admin only)
router.get('/reports', adminController.getReports);

// @route   PUT /api/admin/reports/:id
// @desc    Handle content report
// @access  Private (Admin only)
router.put('/reports/:id', adminController.handleReport);

// @route   GET /api/admin/logs
// @desc    Get system logs
// @access  Private (Admin only)
router.get('/logs', adminController.getSystemLogs);

export default router;
