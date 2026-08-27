const jwt = require('jsonwebtoken');

// TODO: move to .env
const SECRET_KEY = 'secret';

const jwtAuth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) {
        return res.status(401).json({ message: 'No token' });
    }

    jwt.verify(token, SECRET_KEY, (err, userData) => {
        if (err) {
            return res.status(403).json({ message: 'JWT verification error' });
        }
        req.user = userData;
        next();
    });
};

module.exports = { jwtAuth };
