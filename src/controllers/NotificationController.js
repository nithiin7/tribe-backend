const { Op, Sequelize } = require('sequelize');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validator');
const db = require('../models');
require('dotenv').config();

const GLOBAL_CONSTANTS = require('../constants/global');

const Notification = db.Notification;
const User = db.User;

class NotificationController {
  /**
   * Create Notification
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description:: Create Notification for a user
   */
  async createNotification(req, res) {
    const { userId, message, content } = req.body;

    try {
      const validationRules = {
        userId: {
          validators: [
            body('userId').notEmpty().withMessage('User ID is required'),
          ],
        },
      };

      validate(validationRules, req, res, async () => {
        const user = await User.findByPk(userId);

        if (!user) {
          return res.status(200).send({
            success: false,
            message: 'User does not exist',
          });
        }

        const newNotification = await Notification.create({
          user_id: userId,
          message: message,
          content: content,
        });

        await newNotification.setNotifications(user);

        return res.status(200).send({
          success: true,
          message: 'Notification created',
          data: newNotification,
        });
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
   * Find Chats
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description:: Find Chats between users
   */
  async findChat(req, res) {
    const { firstId, secondId } = req.body;

    try {
      const validationRules = {
        firstId: {
          validators: [
            body('firstId').notEmpty().withMessage('First ID is required'),
          ],
        },
        secondId: {
          validators: [
            body('secondId').notEmpty().withMessage('Second ID is required'),
          ],
        },
      };

      validate(validationRules, req, res, async () => {
        const chat = await Chat.findOne({
          where: {
            members: {
              [Op.and]: [
                Sequelize.literal(`FIND_IN_SET('${firstId}', members)`),
                Sequelize.literal(`FIND_IN_SET('${secondId}', members)`),
              ],
            },
          },
        });

        if (chat) {
          return res.status(200).send({
            success: true,
            message: 'Chat found',
            data: chat,
          });
        }

        return res.status(200).send({
          success: false,
          message: 'Chat Not found',
        });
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

module.exports = NotificationController;
