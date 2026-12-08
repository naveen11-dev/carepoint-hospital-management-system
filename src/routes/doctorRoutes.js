
const express = require('express');
const router = express.Router();

const {
    addDoctor,
    getAllDoctors,
    getDoctorById,
    updateDoctor,
    deleteDoctor
} = require('../controllers/doctorController');

const { requireAuth, authorizeRoles } = require('../middleware/authMiddleware');

// View all doctors
router.get('/', getAllDoctors);

// View one doctor
router.get('/:id', getDoctorById);

// Admin-only operations
router.post('/', requireAuth, authorizeRoles('admin'), addDoctor);
router.put('/:id', requireAuth, authorizeRoles('admin'), updateDoctor);
router.delete('/:id', requireAuth, authorizeRoles('admin'), deleteDoctor);

module.exports = router;
