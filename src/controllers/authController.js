
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// Patient registration
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please fill in all fields'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check whether the email already exists in MongoDB
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save the new patient in MongoDB
        await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: 'patient'
        });

        return res.status(201).json({
            success: true,
            message: 'Registration successful'
        });

    } catch (error) {
        console.error('Registration error:', error);

        // Handle duplicate email errors
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Registration failed'
        });
    }
};


// Patient login with session
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find the user in MongoDB
        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Create a new session after successful login
        req.session.regenerate((err) => {
            if (err) {
                console.error(err);

                return res.status(500).json({
                    success: false,
                    message: 'Could not create login session'
                });
            }

            // Store safe user information in the session
            req.session.user = {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role
            };

            // Save the session
            req.session.save((saveError) => {
                if (saveError) {
                    console.error(saveError);

                    return res.status(500).json({
                        success: false,
                        message: 'Could not save login session'
                    });
                }

                return res.json({
                    success: true,
                    message: 'Login successful',
                    user: req.session.user
                });
            });
        });

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
};


// Check whether the patient is logged in
exports.getCurrentUser = (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Please log in first'
        });
    }

    res.json({
        success: true,
        authenticated: true,
        user: req.session.user
    });
};


// Patient logout
exports.logout = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: 'Logout failed'
            });
        }

        res.clearCookie('connect.sid', {
            path: '/'
        });

        return res.json({
            success: true,
            message: 'Logout successful'
        });
    });
};
