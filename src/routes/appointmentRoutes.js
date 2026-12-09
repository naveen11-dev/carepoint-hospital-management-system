
const express = require('express');
const router = express.Router();
const {
    bookAppointment,
    getMyAppointments,
    getMyDoctorAppointments,
    getAllAppointments,
    updateAppointmentStatus,
    cancelMyAppointment
} = require('../controllers/appointmentController');
const { requireAuth, authorizeRoles } = require('../middleware/authMiddleware');

// Patient routes
router.post('/', requireAuth, authorizeRoles('patient'), bookAppointment);
router.get('/my', requireAuth, authorizeRoles('patient'), getMyAppointments);
router.delete('/:id', requireAuth, authorizeRoles('patient'), cancelMyAppointment);

// Doctor route
router.get(
    '/doctor/my',
    requireAuth,
    authorizeRoles('doctor'),
    getMyDoctorAppointments
);

// Admin routes
router.get('/', requireAuth, authorizeRoles('admin'), getAllAppointments);
router.put('/:id/status', requireAuth, authorizeRoles('admin'), updateAppointmentStatus);

module.exports = router;
