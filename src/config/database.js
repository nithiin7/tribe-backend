require('dotenv').config();

module.exports = {
  HOST: process.env.MYSQL_DATABASE_HOST,
  USER: process.env.MYSQL_ROOT_USER,
  PASSWORD: process.env.MYSQL_PASSWORD,
  DB: process.env.MYSQL_DATABASE,
  dialect: process.env.MYSQL_DIALECT,

  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
};
