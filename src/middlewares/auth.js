const jwt = require('jsonwebtoken');
require('dotenv').config();

const { apiMessages } = require('../nls/errorMessages');
const { validationMessages } = require('../nls/errorMessages');

const verifyUser = async (req, res, next) => {
  let token = req.headers['authorization'];
  if (!token) {
    return res.status(401).json({
      error: 'Unauthenticated',
      message: 'No token provided',
    });
  }

  try {
    const decoded = jwt.verify(token.split(' ')[1], process.env.JWT_SECRET_KEY);
    req.userData = {
      id: decoded.id,
      email: decoded.email,
    };
    next();
  } catch (error) {
    console.log(error);
    res.status(401).json({ error: 'Invalid token' });
  }
};

module.exports = verifyUser;
