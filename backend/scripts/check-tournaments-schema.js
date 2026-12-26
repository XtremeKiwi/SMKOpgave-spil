require('dotenv').config();
const mysql = require('mysql2/promise');

(async () => {
    try {
        console.log('🔍 Checking tournaments table schema...');
        
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: 'smk_art_hunt'
        });

        const [columns] = await connection.query('SHOW COLUMNS FROM tournaments');
        
        console.log('\n📋 Current columns in tournaments table:');
        columns.forEach(col => {
            console.log(`   - ${col.Field} (${col.Type})`);
        });
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exitCode = 1;
    } finally {
        await connection.end();
    }
})();
