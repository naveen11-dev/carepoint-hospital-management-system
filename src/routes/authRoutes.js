
const express = require('express');
const router = express.Router();

const {
    register,
    login,
    getCurrentUser,
    logout
} = require('../controllers/authController');

const {
    requireAuth,
    authorizeRoles
} = require('../middleware/authMiddleware');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected authentication routes
router.get('/me', requireAuth, getCurrentUser);
router.post('/logout', requireAuth, logout);

// Temporary role-access testing routes
router.get(
    '/test/patient',
    requireAuth,
    authorizeRoles('patient'),
    (req, res) => {
        res.json({
            success: true,
            message: 'Patient access granted'
        });
    }
);

router.get(
    '/test/doctor',
    requireAuth,
    authorizeRoles('doctor'),
    (req, res) => {
        res.json({
            success: true,
            message: 'Doctor access granted'
        });
    }
);

router.get(
    '/test/admin',
    requireAuth,
    authorizeRoles('admin'),
    (req, res) => {
        res.json({
            success: true,
            message: 'Admin access granted'
        });
    }
);

module.exports = router;
