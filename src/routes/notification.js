const express = require('express');
const router = express.Router();

const NotificationController = require('../controllers/NotificationController');
const notificationController = new NotificationController();

router.post(
  '/create',
  notificationController.createNotification.bind(notificationController),
);
// router.get(
//   '/get/:notificationId',
//   notificationController.getMessages.bind(notificationController),
// );

module.exports = router;
