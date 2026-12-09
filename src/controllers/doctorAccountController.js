
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Doctor = require('../models/Doctor');

// Admin creates and links a doctor login account
const createDoctorAccount = async (req, res) => {
    try {
        const { doctorId, password } = req.body;

        if (!doctorId || !password) {
            return res.status(400).json({
                success: false,
                message: 'Doctor ID and password are required'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(doctorId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid doctor ID'
            });
        }

        if (typeof password !== 'string' || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters'
            });
        }

        const doctor = await Doctor.findById(doctorId);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor profile not found'
            });
        }

        if (doctor.user) {
            return res.status(409).json({
                success: false,
                message: 'This doctor already has a login account'
            });
        }

        const existingUser = await User.findOne({
            email: doctor.email
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'An account already exists with this doctor email'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name: doctor.name,
            email: doctor.email,
            password: hashedPassword,
            role: 'doctor'
        });

        doctor.user = user._id;

        try {
            await doctor.save();
        } catch (error) {
            await User.findByIdAndDelete(user._id);
            throw error;
        }

        return res.status(201).json({
            success: true,
            message: 'Doctor login account created and linked successfully',
            doctor: {
                id: doctor._id,
                name: doctor.name,
                email: doctor.email,
                userId: user._id
            }
        });

    } catch (error) {
        console.error('Create doctor account error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to create doctor account'
        });
    }
};

module.exports = {
    createDoctorAccount
};
