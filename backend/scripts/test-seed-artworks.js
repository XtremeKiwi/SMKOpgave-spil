// Test artwork seeding with detailed logging
const Database = require('../src/models/Database');
const { seedArtworks } = require('../src/services/seedData');

(async () => {
  console.log('🔍 Starting artwork seeding test...\n');
  
  try {
    const count = await seedArtworks();
    console.log(`\n✅ SUCCESS! Seeded ${count} artworks.\n`);
  } catch (error) {
    console.error('❌ FAILED:', error.message);
    console.error(error.stack);
  }

  // Verify by counting artworks
  try {
    const { pool } = Database;
    const [rows] = await pool.execute('SELECT COUNT(*) as count FROM artworks');
    console.log(`📊 Total artworks in database: ${rows[0].count}`);
    await pool.end();
  } catch (error) {
    console.error('❌ Failed to verify:', error.message);
  }
})();
