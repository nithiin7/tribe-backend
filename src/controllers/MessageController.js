const { Op, Sequelize } = require('sequelize');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validator');
const db = require('../models');
require('dotenv').config();

const GLOBAL_CONSTANTS = require('../constants/global');

const User = db.User;
const Message = db.Message;
const ChatRoom = db.ChatRoom;

class MessageController {
  /**
   * Create Message
   * @param {Object} req - Request object
   * @param {Object} res - Create new message
   */
  async createMessage(req, res) {
    const { chatRoomId, senderId, receiverId, content } = req.body;

    try {
      const validationRules = {
        chatRoomId: {
          validators: [
            body('chatRoomId')
              .trim()
              .notEmpty()
              .withMessage('ChatRoom ID is required'),
          ],
        },
        senderId: {
          validators: [
            body('senderId')
              .trim()
              .notEmpty()
              .withMessage('Sender ID is required'),
          ],
        },
        receiverId: {
          validators: [
            body('receiverId')
              .trim()
              .notEmpty()
              .withMessage('Receiver ID is required'),
          ],
        },
        content: {
          validators: [
            body('content')
              .trim()
              .notEmpty()
              .withMessage('Content is required')
              .isLength({ max: 1000 })
              .withMessage('Content should be at most 1000 characters long'),
          ],
        },
      };

      validate(validationRules, req, res, async () => {
        const sender = await User.findByPk(senderId);
        const receiver = await User.findByPk(receiverId);

        if (!sender || !receiver) {
          return res.status(200).send({
            success: false,
            message: 'Sender or receiver does not exist',
          });
        }

        const chatRoom = await ChatRoom.findOne({
          where: {
            [Op.and]: [
              {
                members: {
                  [Op.and]: [
                    Sequelize.literal(`FIND_IN_SET('${senderId}', members)`),
                    Sequelize.literal(`FIND_IN_SET('${receiverId}', members)`),
                  ],
                },
              },
              {
                id: chatRoomId,
              },
            ],
          },
        });

        if (!chatRoom) {
          return res.status(200).send({
            success: false,
            message: 'Chat not found between users',
          });
        }

        const message = await Message.create({
          receiver_id: receiverId,
          sender_id: senderId,
          content: content,
          chat_room_id: chatRoomId,
        });

        if (message) {
          return res.status(200).send({
            success: true,
            message: 'Message created',
          });
        }

        return res.status(200).send({
          success: false,
          message: 'Some error occurred',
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
   * Get Messages
   * @param {Object} req - Request object
   * @param {Object} res - Get all messages for a user
   */
  async getMessages(req, res) {
    const { chatRoomId } = req.params;
    try {
      const messages = await Message.findAll({
        attributes: ['id', 'receiver_id', 'content', 'created_at'],
        include: [
          {
            model: User,
            as: 'receiver',
            attributes: [
              'id',
              'first_name',
              'last_name',
              'email',
              'phone_number',
            ],
          },
          {
            model: User,
            as: 'sender',
            attributes: [
              'id',
              'first_name',
              'last_name',
              'email',
              'phone_number',
            ],
          },
          {
            model: ChatRoom,
            as: 'chatRoom',
            attributes: ['id', 'members'],
          },
        ],
        where: { chat_room_id: chatRoomId },
      });
      const data = messages.map((message) => {
        return {
          id: message.id,
          receiverId: message.receiver_id,
          content: message.content,
          receiverName: message.receiver.first_name,
          senderName: message.sender.first_name,
          createdAt: message.created_at,
        };
      });

      if (messages) {
        return res.status(200).send({
          success: true,
          message: 'Chats fetched',
          data: data,
        });
      }
      return res.status(200).send({
        success: false,
        message: 'Some error occurred',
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

module.exports = MessageController;
