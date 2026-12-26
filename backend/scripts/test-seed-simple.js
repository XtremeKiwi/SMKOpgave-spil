/**
 * Test seeding all tables with progress logging
 */

require('dotenv').config();
const path = require('path');
const { pool, initialize } = require(path.join(__dirname, '../src/models/Database'));

// UUID v4 generator function
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

async function seedAll() {
    console.log('🌱 SMK Art Hunt Database Seeding');
    console.log('=================================\n');
    
    try {
        // Initialize database
        console.log('📁 Initializing database tables...');
        await initialize();
        console.log('✅ Database initialized\n');
        
        // Test 1: Insert one achievement
        console.log('📝 Testing achievement insert...');
        const testAchievementId = generateUUID();
        await pool.execute(
            'INSERT INTO achievements (id, name, description, requirements, points, category) VALUES (?, ?, ?, ?, ?, ?)',
            [testAchievementId, 'Test Achievement', 'A test achievement', 
             JSON.stringify({ type: 'test' }), 10, 'General']
        );
        console.log('   ✅ Inserted test achievement\n');
        
        // Test 2: Insert one tournament
        console.log('📝 Testing tournament insert...');
        const testTournamentId = generateUUID();
        await pool.execute(
            'INSERT INTO tournaments (id, title, description, start_date) VALUES (?, ?, ?, ?)',
            [testTournamentId, 'Test Tournament', 'A test tournament', '2026-11-01']
        );
        console.log('   ✅ Inserted test tournament\n');
        
        // Verify counts
        console.log('📊 Current database state:');
        const [achievements] = await pool.execute('SELECT COUNT(*) as count FROM achievements');
        const [tournaments] = await pool.execute('SELECT COUNT(*) as count FROM tournaments');
        
        console.log(`   Achievements: ${achievements[0].count}`);
        console.log(`   Tournaments: ${tournaments[0].count}\n`);
        
        console.log('========================================');
        console.log('✅ Basic seeding test completed!');
        console.log('========================================\n');
        
    } catch (error) {
        console.error('\n❌ Error occurred:', error.message);
        if (error.stack) {
            console.error(error.stack);
        }
        process.exit(1);
    } finally {
        // Clean up test data
        await pool.execute('DELETE FROM achievements WHERE id = ?', [testAchievementId]);
        await pool.execute('DELETE FROM tournaments WHERE id = ?', [testTournamentId]);
        
        // Final cleanup
        console.log('🧹 Cleaning up test data...');
        const [finalAchievements] = await pool.execute('SELECT COUNT(*) as count FROM achievements');
        console.log(`   Achievements after cleanup: ${finalAchievements[0].count}\n`);
        
        process.exit(0);
    }
}

seedAll();
