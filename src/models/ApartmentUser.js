'use strict';
const { Model } = require('sequelize');
const db = require('./index');

const User = db.User;
const Apartment = db.Apartment;

module.exports = (sequelize, DataTypes) => {
  class ApartmentUser extends Model {
    static associate(models) {}
  }
  ApartmentUser.init(
    {
      user_id: {
        type: DataTypes.INTEGER,
        references: {
          model: User,
          key: 'id',
        },
      },
      apartment_id: {
        type: DataTypes.INTEGER,
        references: {
          model: Apartment,
          key: 'id',
        },
      },
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: 'ApartmentUser',
      tableName: 'users_has_apartments',
      timestamps: true,
      underscored: true,
    },
  );
  return ApartmentUser;
};
