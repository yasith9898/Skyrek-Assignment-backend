const express = require('express');
const Room = require('../models/Room');
const { protect, admin } = require('../middleware/auth');
const router = express.Router();

// Get all rooms
router.get('/', async (req, res) => {
    try {
        const rooms = await Room.find();
        res.json(rooms);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get available rooms
router.get('/available', async (req, res) => {
    try {
        const rooms = await Room.find({ status: 'available' });
        res.json(rooms);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add new room (Admin only)
router.post('/', protect, admin, async (req, res) => {
    try {
        const { number, type, price, description, amenities } = req.body;

        const roomExists = await Room.findOne({ number });
        if (roomExists) {
            return res.status(400).json({ message: 'කාමර අංකය දැනටමත් පවතී' });
        }

        const room = await Room.create({
            number,
            type,
            price,
            description,
            amenities: amenities || []
        });

        res.status(201).json(room);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update room (Admin only)
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const room = await Room.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!room) {
            return res.status(404).json({ message: 'කාමරය හමු නොවීය' });
        }

        res.json(room);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete room (Admin only)
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const room = await Room.findByIdAndDelete(req.params.id);

        if (!room) {
            return res.status(404).json({ message: 'කාමරය හමු නොවීය' });
        }

        res.json({ message: 'කාමරය මකා දමන ලදී' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;