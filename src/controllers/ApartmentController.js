const { body } = require('express-validator');
const { validate } = require('../middlewares/validator');
const db = require('../models');
const { paginateData } = require('../utils/paginate');
require('dotenv').config();

const GLOBAL_CONSTANTS = require('../constants/global');
const { Op } = require('sequelize');

const Apartment = db.Apartment;
const User = db.User;

class ApartmentController {
  /**
   * List all Apartments
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description:: List all apartments
   */
  async getAllApartments(req, res) {
    const { keyword, page } = req.query;
    try {
      let apartments;
      if (keyword) {
        apartments = await Apartment.findAll({
          attributes: ['floor', 'apartment_number'],
          include: [
            {
              model: User,
              as: 'users',
              attributes: ['first_name', 'last_name', 'email', 'phone_number'],
            },
          ],
          where: {
            [Op.or]: [
              { floor: { [Op.like]: `%${keyword}%` } },
              { apartment_number: { [Op.like]: `%${keyword}%` } },
              { '$users.first_name$': { [Op.like]: `%${keyword}%` } },
              { '$users.last_name$': { [Op.like]: `%${keyword}%` } },
              { '$users.email$': { [Op.like]: `%${keyword}%` } },
              { '$users.phone_number$': { [Op.like]: `%${keyword}%` } },
            ],
          },
        });
      } else {
        apartments = await Apartment.findAll({
          attributes: ['floor', 'apartment_number'],
          include: [
            {
              model: User,
              as: 'users',
              attributes: ['first_name', 'last_name', 'email', 'phone_number'],
            },
          ],
        });
      }

      if (!apartments || apartments.length === 0) {
        return res.status(200).send({
          success: true,
          message: 'No Apartments found',
          data: {
            data: [],
          },
        });
      }

      const data = paginateData(apartments, page == null ? 1 : page);

      return res.status(200).send({
        success: true,
        message: 'Apartments successfully loaded',
        data,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: 'Internal Server Error',
      });
    }
  }
  /**
   * /**
   * Get an Apartment
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description:: Get an apartments
   */
  async getOneApartment(req, res) {
    const { floor, apartmentNumber } = req.body;

    try {
      const apartments = await Apartment.findOne({
        attributes: ['floor', 'apartment_number'],
        where: {
          floor: floor,
          apartment_number: apartmentNumber,
        },
        include: [
          {
            model: User,
            as: 'users',
            attributes: ['first_name', 'last_name', 'email', 'phone_number'],
          },
        ],
      });

      if (!apartments || apartments.length === 0) {
        return res.status(200).send({
          success: true,
          message: 'No Apartment found',
        });
      }

      const users = apartments.users.map((user) => ({
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        phoneNumber: user.phone_number,
      }));

      const data = {
        floor: apartments.floor,
        apartmentNumber: apartments.apartment_number,
        users: users,
      };
      return res.status(200).send({
        success: true,
        message: 'Apartments successfully loaded',
        data: data,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: 'Internal Server Error',
      });
    }
  }
  /**
   * Get apartment Data
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description:: Get apartment data - floor and ids
   */
  async getApartmentDetails(req, res) {
    try {
      let data = await Apartment.findAll({
        attributes: ['floor', 'apartment_number'],
        group: ['floor', 'apartment_number'],
        raw: true,
      });

      if (!data || data.length === 0) {
        return res.status(200).send({
          success: true,
          message: 'No Data found',
        });
      }

      const floors = [...new Set(data.map((apartment) => apartment.floor))];
      const apartmentNumbers = [
        ...new Set(data.map((apartment) => apartment.apartment_number)),
      ];

      return res.status(200).send({
        success: true,
        message: 'Apartment Data successfully loaded',
        data: { floors: floors, apartmentNumbers: apartmentNumbers },
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: 'Internal Server Error',
      });
    }
  }
  /**
   * Create apartment
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description:: Create apartment
   */
  async createApartment(req, res) {
    const { apartmentNumber, floor } = req.body;

    try {
      const validationRules = {
        apartmentNumber: {
          validators: [
            body('apartmentNumber')
              .notEmpty()
              .withMessage('Apartment Number is required'),
          ],
        },
        floor: {
          validators: [
            body('floor').notEmpty().withMessage('Floor is required'),
          ],
        },
      };

      validate(validationRules, req, res, async () => {
        const existingApartment = await Apartment.findOne({
          where: {
            apartment_number: apartmentNumber,
            floor,
          },
        });

        if (existingApartment) {
          return res.status(400).json({
            success: false,
            message: 'Apartment already exists',
          });
        }

        await Apartment.create({ apartment_number: apartmentNumber, floor });

        return res.status(201).json({
          success: true,
          message: 'Apartment created successfully',
        });
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        success: false,
        message: 'Internal Server Error',
      });
    }
  }
}

module.exports = ApartmentController;
