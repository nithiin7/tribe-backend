'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class ChatRoom extends Model {
    static associate(models) {
      ChatRoom.belongsToMany(models.User, {
        through: 'users_has_chat_rooms',
        foreignKey: 'chat_room_id',
        otherKey: 'user_id',
        as: 'users',
      });
      ChatRoom.hasMany(models.Message, {
        foreignKey: 'chat_room_id',
        as: 'messages',
      });
    }
  }
  ChatRoom.init(
    {
      id: {
        primaryKey: true,
        autoIncrement: true,
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      members: {
        type: DataTypes.STRING,
        get() {
          const value = this.getDataValue('members');
          return value ? value.split(',') : [];
        },
        set(value) {
          this.setDataValue('members', value.join(','));
        },
      },
    },
    {
      sequelize,
      modelName: 'ChatRoom',
      tableName: 'chat_rooms',
      timestamps: true,
      underscored: true,
    },
  );
  return ChatRoom;
};
