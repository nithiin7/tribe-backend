const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const router = require('../routes/index');

require('dotenv').config();

const bootstrapApplication = async (server) => {
  try {
    server.use(express.json());
    server.use(express.urlencoded({ extended: true }));
    server.use(bodyParser.json());
    server.use(express.static('public'));
    server.use(cors({ origin: '*' }));

    server.use('/', router);
    server.listen(process.env.PORT, () => {
      console.log(`🚀 Server listening on port ${process.env.PORT || 8000}`);
      server.use(function (req, res, next) {
        res.header('Access-Control-Allow-Origin', '*');
        res.header(
          'Access-Control-Allow-Headers',
          'Origin, X-Requested-With, Content-Type, Accept',
        );
        next();
      });
    });
  } catch (error) {
    console.log(`Server error: ${error}`);
  }
};

module.exports = bootstrapApplication;
