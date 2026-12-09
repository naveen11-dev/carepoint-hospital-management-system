
const express = require('express');
const router = express.Router();

const {
    addDoctor,
    getAllDoctors,
    getDoctorById,
    updateDoctor,
    deleteDoctor,
    getMyDoctorProfile
} = require('../controllers/doctorController');

const {
    requireAuth,
    authorizeRoles
} = require('../middleware/authMiddleware');

// Logged-in doctor's own profile
router.get(
    '/me',
    requireAuth,
    authorizeRoles('doctor'),
    getMyDoctorProfile
);

// View all doctors
router.get('/', getAllDoctors);

// View one doctor
router.get('/:id', getDoctorById);

// Admin-only operations
router.post('/', requireAuth, authorizeRoles('admin'), addDoctor);
router.put('/:id', requireAuth, authorizeRoles('admin'), updateDoctor);
router.delete('/:id', requireAuth, authorizeRoles('admin'), deleteDoctor);

module.exports = router;
