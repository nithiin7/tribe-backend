const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validator');
const db = require('../models');
const { sendEmail } = require('../services/mail');
require('dotenv').config();

const GLOBAL_CONSTANTS = require('../constants/global');
const constant = require('../constants/constant');

const User = db.User;
const Role = db.Role;
const Apartment = db.Apartment;

class AuthController {
  /**
   * Register
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description:: Register functionality to register a user
   */
  async register(req, res) {
    try {
      const validationRules = {
        firstName: {
          validators: [
            body('firstName')
              .trim()
              .notEmpty()
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_FIRST_NAME_REQUIRED)
              .isLength({ min: 2, max: 255 })
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_FIRST_NAME_LENGTH),
          ],
        },
        lastName: {
          validators: [
            body('lastName')
              .trim()
              .notEmpty()
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_LAST_NAME_REQUIRED)
              .isLength({ min: 1, max: 255 })
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_LAST_NAME_LENGTH),
          ],
        },
        email: {
          validators: [
            body('email')
              .trim()
              .notEmpty()
              .isEmail()
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_EMAIL_REQUIRED),
          ],
        },
        phoneNumber: {
          validators: [
            body('phoneNumber')
              .trim()
              .notEmpty()
              .isMobilePhone()
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_PHONE_FORMAT),
          ],
        },
        floor: {
          validators: [
            body('floor')
              .trim()
              .notEmpty()
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_FLOOR_REQUIRED)
              .isInt({ min: 1, max: 99 })
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_FLOOR_RANGE),
          ],
        },
        apartmentNumber: {
          validators: [
            body('apartmentNumber')
              .trim()
              .notEmpty()
              .isAlpha()
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_APARTMENT_ID_ALPHA),
          ],
        },
        password: {
          validators: [
            body('password')
              .trim()
              .notEmpty()
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_PASSWORD_REQUIRED)
              .isLength({ min: 8 })
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_PASSWORD_LENGTH)
              .matches(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
              )
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_PASSWORD_FORMAT),
          ],
        },
      };

      validate(validationRules, req, res, async () => {
        const {
          firstName,
          lastName,
          email,
          phoneNumber,
          floor,
          apartmentNumber,
          password,
        } = req.body;

        let user = await User.findOne({
          where: { email: email.toLowerCase() },
        });

        if (user) {
          return res.status(200).send({
            success: false,
            message: 'Cannot register! User already exists.',
          });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const apartment = await Apartment.findOne({
          where: { floor: floor, apartment_number: apartmentNumber },
        });

        if (!apartment) {
          return res.status(200).send({
            success: false,
            message: 'Entered Apartment does not exist',
          });
        }

        user = await User.create({
          first_name: firstName,
          last_name: lastName,
          email: email,
          phone_number: phoneNumber,
          password: hashedPassword,
          otp: await this.generateOTP(),
          is_verified: false,
          role_id: constant.USER,
        });

        await user.addApartment(apartment, { through: { status: 'owner' } });

        const mailOptions = {
          from: process.env.EMAIL_USERNAME,
          to: user.email,
          subject: 'OTP Verification',
          text: `Your OTP for Email Verification is ${user.otp}`,
        };

        const emailVerified = await sendEmail(mailOptions);

        if (!emailVerified) {
          return res.status(200).send({
            success: false,
            message: 'Some error sending OTP',
          });
        }

        res.status(201).send({
          success: true,
          message: 'User created',
          token: await this.createToken(user.id, user.email),
          data: {
            id: user.id,
            firstName: user.first_name,
            lastName: user.last_name,
            email: user.email,
          },
        });
      });
    } catch (error) {
      console.log('Error creating user', error);
      return res.status(500).send({
        success: false,
        message: 'Internal Server Error',
        error: error.message,
      });
    }
  }

  /**
   * Handle Sign In
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description Sign In a new user
   */
  async signInUser(req, res) {
    try {
      const validationRules = {
        email: {
          validators: [
            body('email')
              .trim()
              .notEmpty()
              .isEmail()
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_EMAIL_REQUIRED),
          ],
        },
        password: {
          validators: [
            body('password')
              .trim()
              .notEmpty()
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_PASSWORD_REQUIRED),
          ],
        },
      };

      validate(validationRules, req, res, async () => {
        const { email, password } = req.body;

        const user = await User.findOne({
          where: { email: email },
          include: [
            {
              model: Role,
              as: 'role',
            },
            {
              model: Apartment,
              as: 'apartments',
              attributes: ['floor', 'apartment_number'],
            },
          ],
        });

        if (!user) {
          return res.status(200).send({
            success: false,
            message: 'User does not exist',
          });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
          return res.status(200).json({
            success: false,
            message: 'Password incorrect',
          });
        }

        return res.status(200).json({
          success: true,
          token: await this.createToken(user.id, user.email),
          message: 'User logged in successfully',
          data: {
            id: user?.id,
            firstName: user?.first_name,
            lastName: user?.last_name,
            email: user?.email,
            role: user?.role?.dataValues?.name,
            isVerified: user?.is_verified,
            apartments: user?.apartments,
          },
        });
      });
    } catch (error) {
      console.log('Error in sign in', error);
      return res.status(500).send({
        success: false,
        message: 'Internal Server Error',
      });
    }
  }

  /**
   * Create JWT Token
   * @param {String} email - Request string
   * @param {String} id - Request string
   * @param {String} token - Response string
   * @description Create JWT Token
   */
  async createToken(id, email) {
    try {
      const data = {
        id: id,
        email: email,
        time: Date(),
      };

      const token = jwt.sign(data, process.env.JWT_SECRET_KEY, {
        expiresIn: process.env.JWT_EXPIRES_IN,
      });

      return token;
    } catch (error) {
      console.log(error);
    }
  }
  /**
   * Verify OTP
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description Verify OTP
   */
  async verifyOTP(req, res) {
    try {
      const validationRules = {
        email: {
          validators: [
            body('email')
              .trim()
              .notEmpty()
              .isEmail()
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_EMAIL_REQUIRED),
          ],
        },
        otp: {
          validators: [
            body('otp')
              .trim()
              .notEmpty()
              .isString()
              .withMessage('OTP is required'),
          ],
        },
      };

      validate(validationRules, req, res, async () => {
        const { email, otp } = req.body;

        const user = await User.findOne({
          where: { email: email },
        });

        if (!user) {
          return res.status(200).send({
            success: false,
            message: 'User does not exist',
          });
        }

        if (user.otp !== otp) {
          return res.status(200).send({
            success: false,
            message: 'Incorrect OTP',
          });
        }

        const verifyUser = await user.update({ is_verified: true });

        if (verifyUser) {
          return res.status(200).send({
            success: true,
            message: 'Email successfully verified',
          });
        }
      });
    } catch (error) {
      console.log('Error in sign in', error);
      return res.status(500).send({
        success: false,
        message: 'Internal Server Error',
      });
    }
  }
  /**
   * Resend OTP
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description Resend OTP
   */
  async resendOTP(req, res) {
    try {
      const validationRules = {
        email: {
          validators: [
            body('email')
              .trim()
              .notEmpty()
              .isEmail()
              .withMessage(GLOBAL_CONSTANTS.VALIDATION_EMAIL_REQUIRED),
          ],
        },
      };

      validate(validationRules, req, res, async () => {
        const { email } = req.body;

        const user = await User.findOne({
          where: { email: email },
        });

        if (!user) {
          return res.status(200).send({
            success: false,
            message: 'User does not exist',
          });
        }

        const generateNewOTP = await user.update({
          otp: await this.generateOTP(),
        });

        const mailOptions = {
          from: process.env.EMAIL_USERNAME,
          to: email,
          subject: 'OTP Verification',
          text: `Your OTP for Email Verification is ${generateNewOTP.otp}`,
        };

        const emailSent = await sendEmail(mailOptions);

        if (generateNewOTP && emailSent) {
          return res.status(200).send({
            success: true,
            message: 'New OTP Sent',
          });
        }
      });
    } catch (error) {
      console.log('Error in sign in', error);
      return res.status(500).send({
        success: false,
        message: 'Internal Server Error',
      });
    }
  }
  /**
   * Generate OTP
   * @param {Number} otp - Response number
   * @description Generate OTP
   */
  async generateOTP() {
    return Math.floor(1000 + Math.random() * 9000);
  }
}

module.exports = AuthController;
