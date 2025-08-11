const express = require('express');
const router = express.Router();

const authRouter = require('./auth');
const userRouter = require('./user');
const apartmentsRouter = require('./apartment');
const chatsRouter = require('./chat');
const messagesRouter = require('./messages');
const notificationsRouter = require('./notification');

const verifyUser = require('../middlewares/auth');

router.get('/', async (req, res) => {
  return res.status(200).json({ data: GLOBAL_CONSTANTS.APPLICATION_LOADED });
});

router.use('/v1/auth', authRouter);
router.use('/v1/user', verifyUser, userRouter);
router.use('/v1/apartment', apartmentsRouter);
router.use('/v1/chat', verifyUser, chatsRouter);
router.use('/v1/message', verifyUser, messagesRouter);
router.use('/v1/notifications', verifyUser, notificationsRouter);

module.exports = router;
