const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const Database = require('../src/models/Database');
const sequelize = require('../src/models/sequelize');
const seedData = require('../src/services/seedData');

async function initializeDatabase() {
    try {
        await Database.initialize();
        await sequelize.authenticate();
        await sequelize.sync();
        const seededAchievements = await seedData.seedAchievements();
        console.log(`✅ Database schema ready; ${seededAchievements} achievements available.`);
    } finally {
        await Promise.all([sequelize.close(), Database.pool.end()]);
    }
}

initializeDatabase().catch((error) => {
    console.error('❌ Database initialization failed:', error.message);
    process.exitCode = 1;
});
