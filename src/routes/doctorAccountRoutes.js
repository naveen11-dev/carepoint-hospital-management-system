
const express = require('express');
const router = express.Router();

const {
    createDoctorAccount
} = require('../controllers/doctorAccountController');

const {
    requireAuth,
    authorizeRoles
} = require('../middleware/authMiddleware');

router.post(
    '/',
    requireAuth,
    authorizeRoles('admin'),
    createDoctorAccount
);

module.exports = router;
