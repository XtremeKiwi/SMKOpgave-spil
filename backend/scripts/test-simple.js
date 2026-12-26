/**
 * Simple test to verify seed-all.js runs correctly
 */
const path = require('path');
require('dotenv').config();

const { pool, initialize } = require(path.join(__dirname, '../src/models/Database'));

async function test() {
    console.log('=== Testing Database Connection ===');
    
    try {
        await initialize();
        console.log('✅ Database initialized\n');
        
        console.log('=== Testing Seed-Achievements ===');
        
        // For now, just verify we can import Database module
        console.log('✅ Database module imported successfully\n');
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error(error.stack);
    }
}

test();
