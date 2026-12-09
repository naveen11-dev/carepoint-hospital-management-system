
const express = require('express');
const path = require('path');
const session = require('express-session');

const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const doctorAccountRoutes =require('./routes/doctorAccountRoutes');

const app = express();

// Trust proxy in production
if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

// Parse incoming request data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure login sessions
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60
    }
}));

// Authentication routes
app.use('/api/auth', authRoutes);

// Doctor routes
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/doctor-accounts', doctorAccountRoutes);
// Serve frontend files
app.use(express.static(path.join(__dirname, '../public')));

// Homepage
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// API test
app.get('/api/test', (req, res) => {
    res.json({
        success: true,
        message: 'Hospital Management API is running!'
    });
});

module.exports = app;
