
const Doctor = require('../models/Doctor');

// Add a new doctor
exports.addDoctor = async (req, res) => {
    try {
        const {
            name,
            email,
            specialization,
            qualifications,
            experience,
            availability,
            consultationFee
        } = req.body || {};

        if (
            !name ||
            !email ||
            !specialization ||
            !qualifications ||
            experience === undefined ||
            consultationFee === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please fill in all required fields'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingDoctor = await Doctor.findOne({
            email: normalizedEmail
        });

        if (existingDoctor) {
            return res.status(409).json({
                success: false,
                message: 'Doctor email already registered'
            });
        }

        const doctor = await Doctor.create({
            name: name.trim(),
            email: normalizedEmail,
            specialization: specialization.trim(),
            qualifications: qualifications.trim(),
            experience: Number(experience),
            availability: availability || [],
            consultationFee: Number(consultationFee)
        });

        return res.status(201).json({
            success: true,
            message: 'Doctor added successfully',
            doctor
        });

    } catch (error) {
        console.error('Add doctor error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Doctor email already registered'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to add doctor'
        });
    }
};

// Get all doctors
exports.getAllDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find()
            .select('-__v')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: doctors.length,
            doctors
        });

    } catch (error) {
        console.error('Get doctors error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve doctors'
        });
    }
};

const mongoose = require('mongoose');

// Get a single doctor by ID
exports.getDoctorById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid doctor ID'
            });
        }

        const doctor = await Doctor.findById(id).select('-__v');

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        return res.status(200).json({
            success: true,
            doctor
        });

    } catch (error) {
        console.error('Get doctor error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve doctor'
        });
    }
};

exports.updateDoctor = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid doctor ID'
            });
        }

        const allowedFields = [
            'name',
            'email',
            'specialization',
            'qualifications',
            'experience',
            'availability',
            'consultationFee',
            'isAvailable'
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (updates.email !== undefined) {
            if (typeof updates.email !== 'string' || !updates.email.trim()) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid email'
                });
            }

            updates.email = updates.email.trim().toLowerCase();
        }

        const doctor = await Doctor.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true
            }
        ).select('-__v');

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Doctor updated successfully',
            doctor
        });

    } catch (error) {
        console.error('Update doctor error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Doctor email already registered'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to update doctor'
        });
    }
};

exports.deleteDoctor = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid doctor ID'
            });
        }

        const doctor = await Doctor.findByIdAndDelete(id);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Doctor deleted successfully'
        });

    } catch (error) {
        console.error('Delete doctor error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to delete doctor'
        });
    }
};

// Get the logged-in doctor's own profile
exports.getMyDoctorProfile = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({
            user: req.user.id
        }).select('-__v');

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'No doctor profile is linked to this account'
            });
        }

        return res.status(200).json({
            success: true,
            doctor
        });

    } catch (error) {
        console.error('Get doctor profile error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve doctor profile'
        });
    }
};
