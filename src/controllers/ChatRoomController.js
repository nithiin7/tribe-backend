const { Op, Sequelize } = require('sequelize');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validator');
const db = require('../models');
require('dotenv').config();

const GLOBAL_CONSTANTS = require('../constants/global');
const { calculateTimeDifference } = require('../helpers/dateFormat');

const ChatRoom = db.ChatRoom;
const User = db.User;
const Message = db.Message;

class ChatController {
  /**
   * Create Chat Room
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description:: Create chat between users
   */
  async createChat(req, res) {
    const { senderId, receiverId } = req.body;

    try {
      const validationRules = {
        senderId: {
          validators: [
            body('senderId').notEmpty().withMessage('Sender ID is required'),
          ],
        },
        receiverId: {
          validators: [
            body('receiverId')
              .notEmpty()
              .withMessage('Receiver ID is required'),
          ],
        },
      };

      validate(validationRules, req, res, async () => {
        const senderExists = await User.findByPk(senderId);
        const receiverExists = await User.findByPk(receiverId);

        if (!senderExists || !receiverExists) {
          return res.status(200).send({
            success: false,
            message: 'Sender or receiver does not exist',
          });
        }

        const chat = await ChatRoom.findOne({
          where: {
            members: {
              [Op.and]: [
                Sequelize.literal(`FIND_IN_SET('${senderId}', members)`),
                Sequelize.literal(`FIND_IN_SET('${receiverId}', members)`),
              ],
            },
          },
          include: [
            {
              model: User,
              as: 'users',
              attributes: ['id', 'first_name', 'last_name', 'email'],
            },
          ],
        });

        if (chat) {
          const sender = chat.users.find((user) => user.id == senderId);
          const receiver = chat.users.find((user) => (user.id = receiverId));

          const data = {
            chatId: chat.id,
            senderName: `${sender.first_name}`,
            receiverName: `${receiver.first_name}`,
          };

          return res.status(200).send({
            success: true,
            message: 'Chat found',
            data: data,
          });
        }

        const newChat = await ChatRoom.create({
          members: [senderId, receiverId],
        });

        const sender = await User.findByPk(senderId);
        const receiver = await User.findByPk(receiverId);

        await newChat.setUsers([sender, receiver]);

        return res.status(200).send({
          success: true,
          message: 'Chat created',
          data: newChat,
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
   * Find all chats of a user
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description:: Find Chats of a user
   */
  async findUserChats(req, res) {
    const { userId } = req.body;

    try {
      const validationRules = {
        userId: {
          validators: [
            body('userId').notEmpty().withMessage('User ID is required'),
          ],
        },
      };

      validate(validationRules, req, res, async () => {
        let chatRooms;
        if (req?.query.keyword) {
          const keyword = req?.query.keyword;
          chatRooms = await ChatRoom.findAll({
            where: {
              members: {
                [Op.like]: `%${userId}%`,
              },
            },
            include: [
              {
                model: User,
                as: 'users',
                attributes: ['id', 'first_name', 'last_name'],
                where: {
                  [Op.or]: [
                    {
                      first_name: {
                        [Op.like]: `%${keyword}%`,
                      },
                    },
                    {
                      last_name: {
                        [Op.like]: `%${keyword}%`,
                      },
                    },
                  ],
                },
              },
              {
                model: Message,
                as: 'messages',
                attributes: [
                  'id',
                  'receiver_id',
                  'read',
                  'content',
                  'createdAt',
                ],
                order: [['createdAt', 'DESC']],
              },
            ],
          });
        } else {
          chatRooms = await ChatRoom.findAll({
            where: {
              members: {
                [Op.like]: `%${userId}%`,
              },
            },
            include: [
              {
                model: User,
                as: 'users',
                attributes: ['id', 'first_name', 'last_name'],
              },
              {
                model: Message,
                as: 'messages',
                attributes: [
                  'id',
                  'receiver_id',
                  'read',
                  'content',
                  'createdAt',
                ],
                order: [['createdAt', 'DESC']],
              },
            ],
          });
        }

        if (!chatRooms || chatRooms.length === 0) {
          return res.status(200).send({
            success: false,
            message: 'Chat Not found',
          });
        }

        const userChats = chatRooms.map((chatRoom) => {
          const otherMembers = chatRoom.members.filter(
            (member) => member !== userId.toString(),
          );

          const otherUser = chatRoom.users.find(
            (user) => user.id == otherMembers[0],
          );

          const unreadMessages = chatRoom.messages.reduce((count, message) => {
            return (
              count + (message.receiver_id === userId && !message.read ? 1 : 0)
            );
          }, 0);

          const lastMessage = chatRoom.messages[0];
          const lastMessageContent = lastMessage ? lastMessage.content : '';
          const lastMessageTime = lastMessage
            ? calculateTimeDifference(lastMessage.createdAt)
            : '';

          return {
            chatId: chatRoom.id,
            userId: otherUser.id,
            name: `${otherUser.first_name} ${otherUser.last_name}`,
            unreadMessages: unreadMessages,
            lastMessage: lastMessageContent,
            lastMessageTime,
            createdAt: chatRoom.createdAt,
          };
        });

        return res.status(200).send({
          success: true,
          message: 'Chat found',
          data: userChats,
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
  /**
   * Set messages to read
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @description Set messages to read
   */
  async setUnreadMessages(req, res) {
    const { chatRoomId, userId } = req.body;

    try {
      const validationRules = {
        chatRoomId: {
          validators: [
            body('chatRoomId')
              .notEmpty()
              .withMessage('Chat Room ID is required'),
          ],
        },
        userId: {
          validators: [
            body('userId').notEmpty().withMessage('User ID is required'),
          ],
        },
      };

      validate(validationRules, req, res, async () => {
        const chatRoom = await ChatRoom.findByPk(chatRoomId);

        if (!chatRoom) {
          return res.status(404).send({
            success: false,
            message: 'Chat Room not found',
          });
        }

        const chat = await ChatRoom.findOne({
          where: {
            members: {
              [Op.and]: [
                Sequelize.literal(`FIND_IN_SET('${userId}', members)`),
              ],
            },
          },
        });

        if (!chat) {
          return res.status(200).send({
            success: false,
            message: 'Chat of the user not found',
          });
        }

        const messageRead = await Message.update(
          { read: true },
          {
            where: {
              chat_room_id: chatRoomId,
              receiver_id: userId,
            },
          },
        );

        if (messageRead) {
          return res.status(200).send({
            success: true,
            message: 'Messages read',
            data: messageRead,
          });
        }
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

module.exports = ChatController;
