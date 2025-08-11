'use strict';
const { Model } = require('sequelize');
const db = require('./index');

const User = db.User;
const ChatRoom = db.ChatRoom;

module.exports = (sequelize, DataTypes) => {
  class ChatRoomUsers extends Model {
    static associate(models) {}
  }
  ChatRoomUsers.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        references: {
          model: User,
          key: 'id',
        },
      },
      chat_room_id: {
        type: DataTypes.INTEGER,
        references: {
          model: ChatRoom,
          key: 'id',
        },
      },
    },
    {
      sequelize,
      modelName: 'ChatRoomUsers',
      tableName: 'users_has_chat_rooms',
      timestamps: true,
      underscored: true,
    },
  );
  return ChatRoomUsers;
};
