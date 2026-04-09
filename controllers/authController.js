const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// ================= REGISTER (Unified) =================
exports.registerUser = async (req, res) => {
    try {
        const { name, email, password, role, secretKey } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists)
            return res.status(400).json({ message: 'User already exists' });

        let assignedRole = 'customer';

        if (role === 'admin') {
            if (secretKey !== process.env.ADMIN_SECRET)
                return res.status(403).json({ message: 'Invalid admin secret key' });
            assignedRole = 'admin';
        } else if (role === 'staff') {
            if (secretKey !== process.env.STAFF_SECRET)
                return res.status(403).json({ message: 'Invalid staff secret key' });
            assignedRole = 'staff';
        }

        const user = await User.create({ name, email, password, role: assignedRole });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ================= LOGIN =================
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('+password');

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ================= REGISTER ADMIN (Postman) =================
exports.registerAdmin = async (req, res) => {
    try {
        const { name, email, password, adminSecret } = req.body;

        if (adminSecret !== process.env.ADMIN_SECRET)
            return res.status(403).json({ message: 'Invalid admin secret key' });

        const userExists = await User.findOne({ email });
        if (userExists)
            return res.status(400).json({ message: 'User already exists' });

        const user = await User.create({ name, email, password, role: 'admin' });

        res.status(201).json({
            _id: user._id, name: user.name, email: user.email,
            role: user.role, token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ================= REGISTER STAFF (Postman) =================
exports.registerStaff = async (req, res) => {
    try {
        const { name, email, password, adminSecret } = req.body;

        if (adminSecret !== process.env.ADMIN_SECRET)
            return res.status(403).json({ message: 'Invalid admin secret key' });

        const userExists = await User.findOne({ email });
        if (userExists)
            return res.status(400).json({ message: 'User already exists' });

        const user = await User.create({ name, email, password, role: 'staff' });

        res.status(201).json({
            _id: user._id, name: user.name, email: user.email,
            role: user.role, token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};