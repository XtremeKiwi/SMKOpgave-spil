require('dotenv').config();
const mysql = require('mysql2/promise');

(async () => {
    try {
        console.log('🔧 Adding missing columns to tournaments table...');
        
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: 'smk_art_hunt'
        });

        await connection.query('ALTER TABLE tournaments ADD COLUMN max_participants INT AFTER end_date');
        console.log('✅ Added max_participants column');
        
        await connection.query('ALTER TABLE tournaments ADD COLUMN prize_pool DECIMAL(10,2) AFTER max_participants');
        console.log('✅ Added prize_pool column');
        
        console.log('✅ Tournaments table schema updated successfully!');
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exitCode = 1;
    } finally {
        await connection.end();
    }
})();
