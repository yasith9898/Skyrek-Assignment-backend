const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
    number: {
        type: String,
        required: true,
        unique: true
    },
    type: {
        type: String,
        required: true,
        enum: ['standard', 'deluxe', 'suite']
    },
    price: {
        type: Number,
        required: true
    },
    description: {
        type: String
    },
    status: {
        type: String,
        enum: ['available', 'occupied', 'maintenance'],
        default: 'available'
    },
    amenities: [{
        type: String
    }]
}, {
    timestamps: true
});

module.exports = mongoose.model('Room', roomSchema);