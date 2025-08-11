const express = require('express');
const router = express.Router();

const UserController = require('../controllers/UserController');
const userController = new UserController();

router.get('/list', userController.getAllUsers.bind(userController));
router.get('/details/:id', userController.getOneUser.bind(userController));
router.put('/update/:id', userController.updateUser.bind(userController));
router.delete('/delete/:id', userController.deleteUser.bind(userController));

module.exports = router;
