import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const authMiddleware = async (req, res, next) => {
    try {
        // Get token from header
        const authHeader = req.header('Authorization');
        
        if (!authHeader) {
            return res.status(401).json({ message: 'No token, authorization denied' });
        }

        // Check if Bearer token format
        if (!authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Invalid token format' });
        }

        // Extract token
        const token = authHeader.substring(7);

        if (!token) {
            return res.status(401).json({ message: 'No token, authorization denied' });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get user from database
        const user = await User.findById(decoded.userId).select('-passwordHash');
        
        if (!user) {
            return res.status(401).json({ message: 'Token is not valid' });
        }

        // Check if user is banned (if you implement user banning)
        if (user.isBanned) {
            return res.status(403).json({ message: 'Account has been banned' });
        }

        // Add user to request object
        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: 'Token is not valid' });
        } else if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token has expired' });
        } else {
            console.error('Auth middleware error:', error);
            return res.status(500).json({ message: 'Server error' });
        }
    }
};

export default authMiddleware;
