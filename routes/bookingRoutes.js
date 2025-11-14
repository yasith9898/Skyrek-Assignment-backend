const express = require('express');
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const { protect, admin } = require('../middleware/auth');
const router = express.Router();

// Create new booking
router.post('/', protect, async (req, res) => {
    try {
        const { roomId, checkIn, checkOut, guests } = req.body;

        // Check if room exists and is available
        const room = await Room.findById(roomId);
        if (!room) {
            return res.status(404).json({ message: 'කාමරය හමු නොවීය' });
        }

        if (room.status !== 'available') {
            return res.status(400).json({ message: 'කාමරය ලබා ගත නොහැක' });
        }

        // Calculate total amount
        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);
        const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
        const totalAmount = room.price * nights;

        const booking = await Booking.create({
            room: roomId,
            guest: req.user._id,
            checkIn: checkInDate,
            checkOut: checkOutDate,
            guests,
            totalAmount
        });

        // Update room status
        room.status = 'occupied';
        await room.save();

        await booking.populate('room');
        await booking.populate('guest', 'name email phone');

        res.status(201).json(booking);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Get all bookings (Admin only)
router.get('/', protect, admin, async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('room')
            .populate('guest', 'name email phone')
            .sort({ createdAt: -1 });

        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get user's bookings
router.get('/my-bookings', protect, async (req, res) => {
    try {
        const bookings = await Booking.find({ guest: req.user._id })
            .populate('room')
            .sort({ createdAt: -1 });

        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Check-in
router.put('/:id/checkin', protect, admin, async (req, res) => {
    try {
        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { status: 'checked-in' },
            { new: true }
        ).populate('room').populate('guest', 'name email phone');

        if (!booking) {
            return res.status(404).json({ message: 'වෙන්කිරීම හමු නොවීය' });
        }

        res.json(booking);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Check-out
router.put('/:id/checkout', protect, admin, async (req, res) => {
    try {
        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { status: 'checked-out', paymentStatus: 'paid' },
            { new: true }
        ).populate('room').populate('guest', 'name email phone');

        if (!booking) {
            return res.status(404).json({ message: 'වෙන්කිරීම හමු නොවීය' });
        }

        // Update room status back to available
        await Room.findByIdAndUpdate(booking.room._id, { status: 'available' });

        res.json(booking);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;