const express = require('express');
const router = express.Router();

const ApartmentController = require('../controllers/ApartmentController');
const apartmentController = new ApartmentController();

const verifyUser = require('../middlewares/auth');

router.get(
  '/list',
  verifyUser,
  apartmentController.getAllApartments.bind(apartmentController),
);
router.get(
  '/details',
  apartmentController.getApartmentDetails.bind(apartmentController),
);
router.post(
  '/detail',
  apartmentController.getOneApartment.bind(apartmentController),
);
router.post(
  '/create',
  apartmentController.createApartment.bind(apartmentController),
);

module.exports = router;
