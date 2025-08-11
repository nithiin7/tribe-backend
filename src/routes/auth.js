const express = require('express');
const router = express.Router();

const AuthController = require('../controllers/AuthController');
const authController = new AuthController();

router.post('/register', authController.register.bind(authController));
router.post('/login', authController.signInUser.bind(authController));
router.post('/verifyOTP', authController.verifyOTP.bind(authController));
router.post('/resendOTP', authController.resendOTP.bind(authController));

module.exports = router;
