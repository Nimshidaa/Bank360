const jwt = require('jsonwebtoken');

// MOCK CONFIGURATION
const AZURE_AD_CONFIG = {
    issuer: 'https://login.microsoftonline.com/dummy-tenant-id/v2.0',
    audience: 'dummy-client-id'
};

const MOCK_SECRET_KEY = 'bank360-secret-key-for-dummy-validation';

const validateToken = (req, res, next) => {
    let token = null;
    const authHeader = req.headers.authorization;

    if (authHeader) {
        token = authHeader.split(' ')[1];
    } else if (req.query.token) {
        token = req.query.token;
    }

    if (!token) {
        return res.status(401).json({ message: 'No Authorization token provided (required in header or query)' });
    }
    try {
        const decoded = jwt.verify(token, MOCK_SECRET_KEY, {
            audience: AZURE_AD_CONFIG.audience,
            issuer: AZURE_AD_CONFIG.issuer
        });

        req.user = decoded;
        next();
    } catch (err) {
        console.error('Token validation failed:', err.message);
        return res.status(401).json({ message: 'Invalid or expired token', error: err.message });
    }
};

module.exports = {
    validateToken,
    MOCK_SECRET_KEY,
    AZURE_AD_CONFIG
};
