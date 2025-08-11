'use strict';
/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    const currentDate = new Date();
    await queryInterface.bulkInsert(
      'roles',
      [
        {
          name: 'Admin',
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          name: 'User',
          created_at: currentDate,
          updated_at: currentDate,
        },
      ],
      {},
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('roles', null, {});
  },
};
