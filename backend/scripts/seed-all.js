/**
 * Master seed script for SMK Art Hunt database
 * Inserts initial data into all tables
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') }); // Load environment variables explicitly

const { pool, initialize } = require(path.join(__dirname, '../src/models/Database'));
const sequelize = require(path.join(__dirname, '../src/models/sequelize'));
const seedData = require(path.join(__dirname, '../src/services/seedData'));

// UUID v4 generator function (no external dependency)
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// Handle uncaught exceptions to prevent silent exits
process.on('uncaughtException', (err) => {
    console.error('\n❌ Uncaught Exception:', err.message);
    console.error(err.stack);
});

process.on('unhandledRejection', (reason) => {
    console.error('\n❌ Unhandled Rejection:', reason?.message || reason);
});

console.log('🌱 SMK Art Hunt Database Seeding');
console.log('=================================\n');

// Seeding data
const defaultTournaments = [
    {
        id: generateUUID(),
        title: 'SMK Art Hunt MVP Launch',
        description: 'Den første officielle SMK Art Hunt udfordringsrunde',
        startDate: new Date('2026-11-01T00:00:00Z').toISOString(),
        endDate: new Date('2026-11-30T23:59:59Z').toISOString(),
        maxParticipants: 100,
        prizePool: 0
    }
];

console.log(`Seeding data:`);
console.log(`   - ${defaultTournaments.length} tournaments\n`);

/**
 * Seed achievements table
 */
async function seedAchievements() {
    console.log('🌱 Seeding achievements...');
    const seededCount = await seedData.seedAchievements();
    console.log(`✅ Ensured ${seededCount} achievements\n`);
    return seededCount;
}

/**
 * Seed tournaments table
 */
async function seedTournaments() {
    console.log('🌱 Seeding tournaments...');
    let seededCount = 0;

    try {
        // Clear existing tournaments first
        await pool.execute('DELETE FROM tournaments');
        
        for (const tournament of defaultTournaments) {
            // Convert ISO datetime to MySQL-compatible format (YYYY-MM-DD)
            const startDate = new Date(tournament.startDate).toISOString().split('T')[0];
            const endDate = new Date(tournament.endDate).toISOString().split('T')[0];
            
            await pool.execute(
                'INSERT INTO tournaments (id, title, description, start_date, end_date, max_participants, prize_pool) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [
                    tournament.id || generateUUID(),
                    tournament.title,
                    tournament.description,
                    startDate,
                    endDate,
                    tournament.maxParticipants || null,
                    tournament.prizePool || 0
                ]
            );
            console.log(`   ✅ Added: ${tournament.title}`);
            seededCount++;
        }

        console.log(`✅ Seeded ${seededCount} tournaments\n`);
    } catch (error) {
        console.error('❌ Failed to seed tournaments:', error.message);
        throw error;
    }
}

/**
 * Seed events table (linked to tournaments)
 */
async function seedEvents() {
    console.log('🌱 Seeding events...');
    let seededCount = 0;

    try {
        // Clear existing events first
        await pool.execute('DELETE FROM events');
        
        const launchEvent = {
            id: generateUUID(),
            title: 'Launch Event - SMK Art Hunt MVP',
            description: 'Velkomstbegivenhed for den nye SMK Art Hunt platform',
            dateTime: '2026-11-01 18:00:00' // MySQL DATETIME format
        };

        await pool.execute(
            'INSERT INTO events (id, title, description, date_time) VALUES (?, ?, ?, ?)',
            [launchEvent.id, launchEvent.title, launchEvent.description, launchEvent.dateTime]
        );
        
        console.log(`   ✅ Added: ${launchEvent.title}`);
        seededCount++;

        console.log(`✅ Seeded ${seededCount} events\n`);
    } catch (error) {
        console.error('❌ Failed to seed events:', error.message);
        throw error;
    }
}

/**
 * Master seeding function
 */
async function seedAll() {
    try {
        // Ensure database is initialized first
        await initialize();
        await sequelize.authenticate();
        await sequelize.sync();
        console.log('✅ Database connection established\n');

        console.log('Starting achievements seeding...');
        await seedAchievements();
        console.log('✅ Achievements done, starting tournaments...\n');
        
        await seedTournaments();
        console.log('✅ Tournaments done, starting events...\n');
        
        await seedEvents();
        console.log('✅ Events done, starting artworks...\n');
        
        await seedData.seedArtworks();

        console.log('========================================');
        console.log('🎉 All seeding completed successfully!');
        console.log('========================================\n');
    } catch (error) {
        console.error('\n❌ Seeding failed:', error.message);
        console.error(error.stack);
        // Don't exit immediately - let's see what else is happening
        process.exitCode = 1;
    } finally {
        // Wait a moment to ensure all output is flushed
        await new Promise(resolve => setTimeout(resolve, 500));
    }
}

// Export functions for testing
module.exports = {
    seedAll,
    seedAchievements,
    seedTournaments,
    seedEvents
};

// Run the seeding process when this file is executed directly
if (require.main === module) {
    seedAll();
} else {
    console.log('[DEBUG] Seed script imported; seedAll() was not run.');
}
