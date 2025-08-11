'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Notification extends Model {
    static associate(models) {
      Notification.belongsToMany(models.User, {
        through: 'users_has_notifications',
        foreignKey: 'notification_id',
        otherKey: 'user_id',
        as: 'notifications',
      });
    }
  }
  Notification.init(
    {
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      message: { type: DataTypes.STRING, allowNull: false },
      content: { type: DataTypes.STRING, allowNull: false },
      read: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        get() {
          return Math.round(
            new Date(this.getDataValue('created_at')).getTime() / 1000,
          );
        },
      },
    },
    {
      sequelize,
      modelName: 'Notification',
      timestamps: true,
      underscored: true,
    },
  );
  return Notification;
};
