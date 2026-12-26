// Quick test: Insert one artwork and verify it works
const Database = require('../src/models/Database');
const connectionPool = Database.pool;

async function quickTest() {
  console.log('🔍 Testing single artwork insert...\n');

  // First, check if the artwork already exists
  const existingArtist = await connectionPool.execute(
    'SELECT id FROM artworks WHERE artist = ?',
    ['Unknown Artist']
  );

  let artworkId;
  if (existingArtist[0].length > 0) {
    artworkId = existingArtist[0][0].id;
    console.log(`✅ Using existing artwork ID: ${artworkId}`);
  } else {
    // Insert new artwork (only required columns)
    const result = await connectionPool.execute(
      'INSERT INTO artworks (id, question_text, correct_option_id, question_options) VALUES (?, ?, ?, ?)',
      [
        `test-artwork-${Date.now()}`,
        'Who painted this enigmatic portrait of a young artist?',
        '1',
        JSON.stringify([
          { id: '1', text: '"The Modern Muse" - A groundbreaking work exploring identity and creation in the 21st century.' },
          { id: '2', text: '"Shadows of Tomorrow" - A haunting vision of artists lost to time.' },
          { id: '3', text: '"Echoes of Yesterday" - A nostalgic tribute to forgotten artistic traditions.' },
          { id: '4', text: '"The Silent Canvas" - An exploration of silence, emptiness, and the spaces between words.' }
        ])
      ]
    );
    artworkId = result[0].insertId;
    console.log(`✅ Inserted artwork with ID: ${artworkId}\n`);
  }

  // Verify it exists
  const check = await connectionPool.execute(
    'SELECT id, artist, question_text FROM artworks WHERE id = ?',
    [`test-artwork-${Date.now()}`]
  );

  if (check[0].length > 0) {
    console.log('✅ SUCCESS! Artwork found in database:');
    console.log(JSON.stringify(check[0][0], null, 2));
  } else {
    console.error('❌ FAILED! Artwork not found.');
  }

  await connectionPool.end();
}

quickTest().catch(console.error);
