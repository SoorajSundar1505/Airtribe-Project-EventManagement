const jwt = require("jsonwebtoken");

// JWT secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

const authenticateToken = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
        
        if (!token) {
            return res.status(401).json({ error: 'Access token required' });
        }
        
        jwt.verify(token, JWT_SECRET, (err, user) => {
            if (err) {
                return res.status(403).json({ error: 'Invalid or expired token' });
            }
            
            req.user = user;
            next();
        });
        
    } catch (error) {
        console.error("Authentication error:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const requireOrganizer = (req, res, next) => {
    if (req.user.role !== 'organizer') {
        return res.status(403).json({ error: 'Access denied. Organizer role required.' });
    }
    next();
};

module.exports = {
    authenticateToken,
    requireOrganizer
};
