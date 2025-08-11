const express = require('express');
const router = express.Router();

const ChatController = require('../controllers/ChatRoomController');
const chatController = new ChatController();

router.post('/create', chatController.createChat.bind(chatController));
router.post('/get', chatController.findUserChats.bind(chatController));
router.post('/read', chatController.setUnreadMessages.bind(chatController));

module.exports = router;
