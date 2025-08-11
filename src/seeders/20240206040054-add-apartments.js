'use strict';
/** @type {import('sequelize-cli').Migration} */

const floors = 12;
const apartment_numbers = ['A', 'B', 'C', 'D'];

module.exports = {
  async up(queryInterface, Sequelize) {
    const currentDate = new Date();
    try {
      const apartmentRecords = [];
      for (let floor = 1; floor <= floors; floor++) {
        for (const apartment_number of apartment_numbers) {
          apartmentRecords.push({
            floor,
            apartment_number,
            created_at: currentDate,
            updated_at: currentDate,
          });
        }
      }
      await queryInterface.bulkInsert('apartments', apartmentRecords, {});
    } catch (error) {
      console.log(error);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('People', null, {});
  },
};
