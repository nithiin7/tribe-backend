'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.belongsTo(models.Role, { foreignKey: 'role_id', as: 'role' });
      User.belongsToMany(models.Apartment, {
        through: 'users_has_apartments',
        foreignKey: 'user_id',
        otherKey: 'apartment_id',
        as: 'apartments',
      });
      User.belongsToMany(models.ChatRoom, {
        through: 'users_has_chat_rooms',
        foreignKey: 'user_id',
        otherKey: 'chat_room_id',
        as: 'chats',
      });
      User.belongsToMany(models.Notification, {
        through: 'users_has_notifications',
        foreignKey: 'user_id',
        otherKey: 'notification_id',
        as: 'notifications',
      });
    }
  }
  User.init(
    {
      id: {
        primaryKey: true,
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
      },
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
      },
      first_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      last_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      phone_number: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      role_id: { type: DataTypes.INTEGER, allowNull: false },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      otp: {
        type: DataTypes.STRING,
      },
      is_verified: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      sequelize,
      modelName: 'User',
      timestamps: true,
      underscored: true,
    },
  );
  return User;
};
