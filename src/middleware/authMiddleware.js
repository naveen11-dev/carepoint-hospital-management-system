
const requireAuth = (req, res, next) => {
    // Check whether the user is logged in
    if (!req.session || !req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Please log in first'
        });
    }

    req.user = req.session.user;

    next();
};

// Check whether the logged-in user has an allowed role
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Please log in first'
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission to access this resource'
            });
        }

        next();
    };
};

module.exports = {
    requireAuth,
    authorizeRoles
};
