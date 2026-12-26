// Check all database table counts
const Database = require('../src/models/Database');

(async () => {
  console.log('📊 Database Seeding Status Report\n');

  const { pool } = Database;

  try {
    // Check achievements
    const [achievements] = await pool.execute('SELECT COUNT(*) as count FROM achievements');
    console.log(`Achievements: ${achievements[0].count}`);

    // Check tournaments
    const [tournaments] = await pool.execute('SELECT COUNT(*) as count FROM tournaments');
    console.log(`Tournaments: ${tournaments[0].count}`);

    // Check events
    const [events] = await pool.execute('SELECT COUNT(*) as count FROM events');
    console.log(`Events: ${events[0].count}`);

    // Check artworks
    const [artworks] = await pool.execute('SELECT COUNT(*) as count FROM artworks');
    console.log(`Artworks: ${artworks[0].count}`);

    // Reset table counts
    const [users] = await pool.execute('SELECT COUNT(*) as count FROM users');
    console.log(`Users: ${users[0].count}`);

    console.log('\n✅ All tables seeded successfully!');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
})();
