require('dotenv').config({ path: `../.env` });

module.exports = {
  development: {
    username: process.env.MYSQL_ROOT_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    host: process.env.MYSQL_DATABASE_HOST,
    dialect: process.env.MYSQL_DIALECT,
  },
  production: {
    username: process.env.MYSQL_ROOT_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    host: process.env.MYSQL_DATABASE_HOST,
    dialect: process.env.MYSQL_DIALECT,
  },
};
