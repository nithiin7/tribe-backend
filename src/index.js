const express = require('express');
const bootstrapApplication = require('./bootstrap/app');

const server = express();

bootstrapApplication(server);
