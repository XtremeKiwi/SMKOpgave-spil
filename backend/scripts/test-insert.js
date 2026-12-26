/**
 * Test insert into achievements table
 */

require('dotenv').config();
const path = require('path');
const { pool } = require(path.join(__dirname, '../src/models/Database'));

async function testInsert() {
    try {
        console.log('Testing INSERT into achievements table...');
        
        const uuid = 'test-achievement-uuid';
        await pool.execute(
            'INSERT INTO achievements (id, name, description, requirements, points, category, icon_path) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [
                uuid,
                'Test Achievement',
                'This is a test achievement',
                JSON.stringify({ type: 'test' }),
                100,
                'Test',
                '/images/test.jpg'
            ]
        );
        
        console.log('✅ Test insert successful!');
        
        // Verify the insert
        const [rows] = await pool.execute(
            'SELECT COUNT(*) as count FROM achievements WHERE id = ?',
            [uuid]
        );
        
        console.log(`   Found ${rows[0].count} achievement(s) in database`);
    } catch (error) {
        console.error('❌ Test insert failed:', error.message);
        console.error(error.stack);
    } finally {
        process.exit(0);
    }
}

testInsert();
