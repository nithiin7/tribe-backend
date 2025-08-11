'use strict';
const { Model } = require('sequelize');
const db = require('./index');

const User = db.User;
const Notification = db.Notification;

module.exports = (sequelize, DataTypes) => {
  class NotificationUser extends Model {
    static associate(models) {}
  }
  NotificationUser.init(
    {
      user_id: {
        type: DataTypes.INTEGER,
        references: {
          model: User,
          key: 'id',
        },
      },
      notification_id: {
        type: DataTypes.INTEGER,
        references: {
          model: Notification,
          key: 'id',
        },
      },
    },
    {
      sequelize,
      modelName: 'NotificationUser',
      tableName: 'users_has_notifications',
      timestamps: true,
      underscored: true,
    },
  );
  return NotificationUser;
};
