const db = require('../models');
const GLOBAL_CONSTANTS = require('../constants/global');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validator');

const User = db.User;
const Role = db.Role;
const Apartment = db.Apartment;

class UserController {
  /**
   * List Users
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description:: List all users
   */
  async getAllUsers(req, res) {
    try {
      let users = await User.findAll({
        attributes: ['id', 'first_name', 'last_name', 'email', 'phone_number'],
        include: [
          {
            model: Role,
            attributes: ['name'],
            as: 'role',
          },
          {
            model: Apartment,
            attributes: ['floor', 'apartment_number'],
            as: 'apartments',
          },
        ],
      });

      const data = users.map((user) => {
        return {
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          email: user.email,
          phoneNumber: user.phone_number,
          role: user.role.name,
          floor: user.apartments[0].floor,
          apartmentNumber: user.apartments[0].apartment_number,
        };
      });

      if (!users) {
        return res.status(200).send({
          success: true,
          message: 'No users found',
        });
      }
      return res.status(200).send({
        success: true,
        message: 'Users successfully loaded',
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
   * Get Single User
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description:: List a single user
   */
  async getOneUser(req, res) {
    try {
      let { id } = req.params;
      let user = await User.findOne({
        where: { id: id },
        include: [
          {
            model: Role,
            as: 'roles',
          },
          {
            model: Apartment,
            as: 'apartments',
          },
        ],
      });
      if (!user) {
        return res.status(200).send({
          success: true,
          message: 'No user found',
        });
      }
      return res
        .status(200)
        .send({ success: true, message: 'User found', data: user });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: 'Internal Server Error',
      });
    }
  }

  /**
   * Update User
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description:: Update a user
   */
  async updateUser(req, res) {
    try {
      let { id } = req.params;
      let user = await User.findOne({ where: { id: id } });
      if (!user) {
        return res.status(200).send({
          success: true,
          message: 'No user found',
        });
      }
      await User.update(req.body, { where: { id: id } });
      return res.status(200).send({ success: true, message: 'User updated' });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: 'Internal Server Error',
      });
    }
  }

  /**
   * Delete User
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description:: Delete user
   */
  async deleteUser(req, res) {
    try {
      let { id } = req.params;
      let user = await User.findOne({ where: { id: id } });
      if (!user) {
        return res.status(200).send({
          success: true,
          message: 'No user found',
        });
      }
      User.destroy({ where: { id: id } });
      res.status(200).send({
        success: true,
        message: 'User removed',
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: 'Internal Server Error',
      });
    }
  }
}

module.exports = UserController;
