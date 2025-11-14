const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const router = express.Router();

// User registration
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'පරිශීලකයා දැනටමත් පවතී' });
        }

        const user = await User.create({
            name,
            email,
            password,
            phone
        });

        if (user) {
            const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'fallback_secret', {
                expiresIn: '30d',
            });

            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token
            });
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// User login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'fallback_secret', {
                expiresIn: '30d',
            });

            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token
            });
        } else {
            res.status(401).json({ message: 'වලංගු නොවන ඊමේල් හෝ පාස්වර්ඩ්' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get user profile
router.get('/profile', protect, async (req, res) => {
    res.json(req.user);
});

module.exports = router;