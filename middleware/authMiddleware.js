const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ================= PROTECT ROUTES =================
const protect = async (req, res, next) => {
    let token;

    try {
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer')
        ) {
            token = req.headers.authorization.split(' ')[1];

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            const user = await User.findById(decoded.id).select('-password');

            if (!user) {
                return res.status(401).json({
                    message: 'Not authorized, user no longer exists'
                });
            }

            req.user = user;
            return next();
        }

        return res.status(401).json({
            message: 'Not authorized, no token'
        });

    } catch (error) {
        return res.status(401).json({
            message: 'Not authorized, token failed'
        });
    }
};

// ================= ADMIN ONLY =================
const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        return next();
    }

    return res.status(403).json({
        message: 'Forbidden: Admin access only'
    });
};
// ================= STAFF OR ADMIN =================
const staffOrAdmin = (req, res, next) => {
    if (req.user && (req.user.role === 'admin' || req.user.role === 'staff')) {
        return next();
    }
    return res.status(403).json({ message: 'Forbidden: Staff or Admin access only' });
};

module.exports = { protect, admin, staffOrAdmin };