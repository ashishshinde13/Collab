import jwt from "jsonwebtoken";
import redisClient from "../services/redis.service.js";

export const authUser = async (req, res, next) => {
    try {
        let token;

        // 1. Extract token from cookies or Authorization header
        if (req.cookies?.token) {
            token = req.cookies.token;
        } 
        else if (req.headers?.authorization?.startsWith('Bearer ')) {
            token = req.headers.authorization.split(' ')[1];
        }

        // 2. Reject if no token provided
        if (!token) {
            return res.status(401).json({ 
                success: false,
                error: 'Authorization token is required' 
            });
        }

        // 3. Check Redis blacklist
        const isBlackListed = await redisClient.get(token);
        if (isBlackListed) {
            console.log(`Blacklisted token attempt: ${token.substring(0, 10)}...`);
            
            if (req.cookies?.token) {
                res.clearCookie('token', {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    sameSite: 'strict'
                });
            }

            return res.status(401).json({ 
                success: false,
                error: 'Session expired. Please login again.' 
            });
        }

        // 4. Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;  // Attach user data to request
        req.token = token;  // Optional: For logging

        next();
    } 
    catch (error) {
        console.error('Authentication error:', error.message);

        // Handle specific JWT errors
        if (error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({ 
                success: false,
                error: 'Invalid token' 
            });
        }
        
        if (error instanceof jwt.TokenExpiredError) {
            return res.status(401).json({ 
                success: false,
                error: 'Token expired. Please login again.' 
            });
        }

        // Generic error response
        res.status(401).json({ 
            success: false,
            error: 'Authentication failed' 
        });
    }
};