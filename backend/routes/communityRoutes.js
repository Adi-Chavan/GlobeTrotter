import express from 'express';
import * as communityController from '../controllers/communityController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   GET /api/community/users
// @desc    Get all users (for community discovery)
// @access  Private
router.get('/users', authMiddleware, communityController.getUsers);

// @route   GET /api/community/users/:id
// @desc    Get user profile by ID
// @access  Public
router.get('/users/:id', communityController.getUserProfile);

// @route   POST /api/community/follow/:id
// @desc    Follow/unfollow a user
// @access  Private
router.post('/follow/:id', authMiddleware, communityController.toggleFollow);

// @route   GET /api/community/followers/:id
// @desc    Get user's followers
// @access  Public
router.get('/followers/:id', communityController.getFollowers);

// @route   GET /api/community/following/:id
// @desc    Get users that this user is following
// @access  Public
router.get('/following/:id', communityController.getFollowing);

// @route   GET /api/community/messages
// @desc    Get user's messages
// @access  Private
router.get('/messages', authMiddleware, communityController.getMessages);

// @route   POST /api/community/messages
// @desc    Send a message
// @access  Private
router.post('/messages', authMiddleware, communityController.sendMessage);

// @route   DELETE /api/community/messages/:id
// @desc    Delete a message
// @access  Private
router.delete('/messages/:id', authMiddleware, communityController.deleteMessage);

// @route   GET /api/community/feed
// @desc    Get community feed (trips from followed users)
// @access  Private
router.get('/feed', authMiddleware, communityController.getCommunityFeed);

// @route   GET /api/community/trending
// @desc    Get trending trips
// @access  Public
router.get('/trending', communityController.getTrendingTrips);

// @route   GET /api/community/search
// @desc    Search users and trips
// @access  Public
router.get('/search', communityController.search);

export default router;
