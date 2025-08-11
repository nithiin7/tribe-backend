const express = require('express');
const router = express.Router();

const MessageController = require('../controllers/MessageController');
const messageController = new MessageController();

router.post('/create', messageController.createMessage.bind(messageController));
router.get(
  '/get/:chatRoomId',
  messageController.getMessages.bind(messageController),
);

module.exports = router;
