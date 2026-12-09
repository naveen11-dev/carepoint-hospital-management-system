
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

// Book a new appointment
const bookAppointment = async (req, res) => {
    try {
        const { doctor, appointmentDate, appointmentTime, reason } = req.body;

        if (!doctor || !appointmentDate || !appointmentTime || !reason) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(doctor)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid doctor ID'
            });
        }

        const selectedDoctor = await Doctor.findById(doctor);

        if (!selectedDoctor || !selectedDoctor.isAvailable) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found or unavailable'
            });
        }

        const date = new Date(appointmentDate);

        if (Number.isNaN(date.getTime()) || date <= new Date()) {
            return res.status(400).json({
                success: false,
                message: 'Please select a valid future appointment date'
            });
        }

        const appointment = await Appointment.create({
            patient: req.user.id,
            doctor,
            appointmentDate: date,
            appointmentTime,
            reason
        });

        res.status(201).json({
            success: true,
            message: 'Appointment booked successfully',
            appointment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to book appointment',
            error: error.message
        });
    }
};

// Get logged-in patient's appointments
const getMyAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({
            patient: req.user.id
        })
            .populate('doctor', 'name specialization email')
            .sort({ appointmentDate: -1 });

        res.status(200).json({
            success: true,
            count: appointments.length,
            appointments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch appointments'
        });
    }
};

// Get all appointments (admin)
const getAllAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .populate('patient', 'name email')
            .populate('doctor', 'name specialization')
            .sort({ appointmentDate: -1 });

        res.status(200).json({
            success: true,
            count: appointments.length,
            appointments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch appointments'
        });
    }
    
};

const getMyDoctorAppointments = async (req, res) => {
    try {
        // Find the doctor profile linked to this login account
        const doctor = await Doctor.findOne({
            user: req.user.id
        });

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'No doctor profile is linked to this account'
            });
        }

        // Fetch only appointments assigned to this doctor
        const appointments = await Appointment.find({
            doctor: doctor._id
        })
            .populate('patient', 'name email')
            .populate('doctor', 'name specialization')
            .sort({ appointmentDate: 1 });

        return res.status(200).json({
            success: true,
            count: appointments.length,
            appointments
        });

    } catch (error) {
        console.error('Doctor appointments error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to load doctor appointments'
        });
    }
};


// Update appointment status (admin)
const updateAppointmentStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const allowedStatuses = ['approved', 'cancelled', 'completed'];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid appointment status'
            });
        }

        const appointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Appointment status updated',
            appointment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update appointment'
        });
    }
};

// Patient cancels their own appointment
const cancelMyAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findOne({
            _id: req.params.id,
            patient: req.user.id
        });

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        if (['completed', 'cancelled'].includes(appointment.status)) {
            return res.status(400).json({
                success: false,
                message: 'This appointment cannot be cancelled'
            });
        }

        appointment.status = 'cancelled';
        await appointment.save();

        res.status(200).json({
            success: true,
            message: 'Appointment cancelled successfully',
            appointment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to cancel appointment'
        });
    }
};


module.exports = {
    bookAppointment,
    getMyAppointments,
    getMyDoctorAppointments,
    getAllAppointments,
    updateAppointmentStatus,
    cancelMyAppointment
};
