'use strict';
const { Model, UUIDV4 } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Message extends Model {
    static associate(models) {
      Message.belongsTo(models.User, { foreignKey: 'sender_id', as: 'sender' });
      Message.belongsTo(models.User, {
        foreignKey: 'receiver_id',
        as: 'receiver',
      });
      Message.belongsTo(models.ChatRoom, {
        foreignKey: 'chat_room_id',
        as: 'chatRoom',
      });
    }
  }
  Message.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      uuid: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: UUIDV4,
      },
      sender_id: { type: DataTypes.INTEGER, allowNull: false },
      receiver_id: { type: DataTypes.INTEGER, allowNull: false },
      content: { type: DataTypes.STRING, allowNull: false },
      read: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      chat_room_id: DataTypes.INTEGER,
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
      modelName: 'Message',
      timestamps: true,
      underscored: true,
    },
  );
  return Message;
};
