'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Apartment extends Model {
    static associate(models) {
      Apartment.belongsToMany(models.User, {
        through: 'users_has_apartments',
        foreignKey: 'apartment_id',
        otherKey: 'user_id',
        as: 'users',
      });
    }
  }
  Apartment.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      floor: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      apartment_number: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      owner_id: {
        type: DataTypes.INTEGER,
      },
    },
    {
      sequelize,
      modelName: 'Apartment',
      timestamps: true,
      underscored: true,
    },
  );
  return Apartment;
};
