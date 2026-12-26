require('dotenv').config({ path: __dirname + '/../../.env' });

const mysql = require('mysql2/promise');

async function resetDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: parseInt(process.env.DB_PORT) || 3306,
  });

  console.log('🔄 Resetting database...');

  try {
    // Drop and recreate the artworks table with new schema
    await connection.execute('DROP TABLE IF EXISTS artworks');
    await connection.execute(`
      CREATE TABLE artworks (
        id VARCHAR(255) PRIMARY KEY,
        question_text TEXT NOT NULL,
        question_category VARCHAR(100),
        question_options JSON,
        correct_option_id VARCHAR(255),
        points INTEGER DEFAULT 10,
        object_number VARCHAR(255),
        title VARCHAR(255),
        artist VARCHAR(255),
        production_period VARCHAR(100),
        image_url VARCHAR(500),
        metadata_source_url VARCHAR(500),
        image_source_url VARCHAR(500),
        image_rights JSON,
        clue TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Also reset other tables to ensure consistency
    await connection.execute('DROP TABLE IF EXISTS progress');
    await connection.execute(`
      CREATE TABLE progress (
        id VARCHAR(255) PRIMARY KEY,
        user_id VARCHAR(255),
        artwork_id VARCHAR(255),
        visited BOOLEAN DEFAULT FALSE,
        answered BOOLEAN DEFAULT FALSE,
        correct_answered BOOLEAN DEFAULT FALSE,
        points_earned INTEGER DEFAULT 0,
        streak INTEGER DEFAULT 0,
        last_attempt_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (artwork_id) REFERENCES artworks(id)
      )
    `);

    await connection.execute('DROP TABLE IF EXISTS friends');
    await connection.execute(`
      CREATE TABLE friends (
        id VARCHAR(255) PRIMARY KEY,
        user_id_1 VARCHAR(255),
        user_id_2 VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id_1) REFERENCES users(id),
        FOREIGN KEY (user_id_2) REFERENCES users(id)
      )
    `);

    await connection.execute('DROP TABLE IF EXISTS tournaments');
    await connection.execute(`
      CREATE TABLE tournaments (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255),
        status ENUM('upcoming', 'active', 'completed') DEFAULT 'upcoming',
        start_date TIMESTAMP,
        end_date TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    await connection.execute('DROP TABLE IF EXISTS events');
    await connection.execute(`
      CREATE TABLE events (
        id VARCHAR(255) PRIMARY KEY,
        tournament_id VARCHAR(255),
        title VARCHAR(255),
        description TEXT,
        date TIMESTAMP,
        status ENUM('scheduled', 'in_progress', 'completed') DEFAULT 'scheduled',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (tournament_id) REFERENCES tournaments(id)
      )
    `);

    await connection.execute('DROP TABLE IF EXISTS achievements');
    await connection.execute(`
      CREATE TABLE achievements (
        id VARCHAR(255) PRIMARY KEY,
        title VARCHAR(255),
        description TEXT,
        icon_url VARCHAR(500),
        revealed BOOLEAN DEFAULT FALSE,
        unlocked_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    console.log('✅ Database tables recreated with correct schema');
  } catch (error) {
    console.error('❌ Failed to reset database:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

module.exports = resetDatabase;
