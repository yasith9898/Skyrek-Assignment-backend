const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel_db', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB සම්බන්ධතාවය සාර්ථකයි'))
.catch(err => console.log('❌ MongoDB සම්බන්ධතාවය අසාර්ථක: ', err));

// Basic route
app.get('/', (req, res) => {
    res.json({ 
        success: true,
        message: 'Hotel Management System API',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            rooms: '/api/rooms', 
            bookings: '/api/bookings'
        }
    });
});

// API routes - සෘජුවම import කර භාවිතා කරමු
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/rooms', require('./routes/roomRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));

// 404 handler - සරල version එක
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
        path: req.originalUrl
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`✅ Server එක ${PORT} port එකේ ධාවනය වෙමින් පවතී`);
    console.log(`🔗 Base URL: http://localhost:${PORT}`);
});