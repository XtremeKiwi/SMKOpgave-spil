const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') }); // Load environment variables explicitly

let pool;

const createPool = () => {
    return mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'smk_art_hunt',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    });
};

// Initialize tables and return a promise for the setup to complete
const initialize = async () => {
    // Create a fresh pool for initialization
    const initPool = createPool();
    
    try {
        console.log('🔧 Initializing database tables...');
        
        // Use CREATE TABLE IF NOT EXISTS to avoid errors on existing tables
        // This ensures data persistence across server restarts
        
        // Create users table first (no dependencies)
        await initPool.execute(`CREATE TABLE IF NOT EXISTS users (id VARCHAR(36) PRIMARY KEY, email VARCHAR(255) UNIQUE NOT NULL, password VARCHAR(255) NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
        await ensureUserProfileColumns(initPool);
        console.log('✅ Users table initialized');

        // Create artworks table (no dependencies)
        await initPool.execute(`CREATE TABLE IF NOT EXISTS artworks (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
        console.log('✅ Artworks table initialized');

        // Create progress table (depends on users and artworks)
        await initPool.execute(`CREATE TABLE IF NOT EXISTS progress (user_id VARCHAR(36) PRIMARY KEY, total_score INT DEFAULT 0, current_streak INT DEFAULT 0, longest_streak INT DEFAULT 0, artworks_completed INT DEFAULT 0, last_active DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
        console.log('✅ Progress table initialized');

        // Create friends table (depends on users)
        await initPool.execute(`CREATE TABLE IF NOT EXISTS friends (user_id VARCHAR(36) NOT NULL, friend_id VARCHAR(36) NOT NULL, added_at DATETIME DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (user_id, friend_id), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE, FOREIGN KEY (friend_id) REFERENCES users(id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
        console.log('✅ Friends table initialized');

        // Create tournaments table (no dependencies)
        await initPool.execute(`CREATE TABLE IF NOT EXISTS tournaments (id VARCHAR(36) PRIMARY KEY, title TEXT NOT NULL, description TEXT, start_date DATETIME, end_date DATETIME, max_participants INT, prize_pool DECIMAL(10,2), created_at DATETIME DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
        console.log('✅ Tournaments table initialized');

        // Create events table (depends on tournaments)
        await initPool.execute(`CREATE TABLE IF NOT EXISTS events (id VARCHAR(36) PRIMARY KEY, title TEXT NOT NULL, description TEXT, date_time DATETIME, tournament_id VARCHAR(36), FOREIGN KEY (tournament_id) REFERENCES tournaments(id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
        console.log('✅ Events table initialized');

        // Create achievements table (no dependencies)
        await initPool.execute(`CREATE TABLE IF NOT EXISTS achievements (id VARCHAR(36) PRIMARY KEY, name VARCHAR(255) NOT NULL, description TEXT NOT NULL, requirements JSON NOT NULL, points INT NOT NULL, category VARCHAR(50) NOT NULL, icon_path VARCHAR(255)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
        console.log('✅ Achievements table initialized');

        await initPool.execute(`CREATE TABLE IF NOT EXISTS achievement_seed_state (
            id TINYINT PRIMARY KEY,
            seeded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

        console.log('✅ All database tables initialized successfully!');
    } catch (error) {
        console.error('❌ Database initialization error:', error.message);
        throw error;
    } finally {
        initPool.end();
    }
};

async function ensureUserProfileColumns(databasePool) {
    const [columns] = await databasePool.execute(
        `SELECT COLUMN_NAME FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'`
    );
    const existingColumns = new Set(columns.map((column) => column.COLUMN_NAME));

    if (!existingColumns.has('username')) {
        await databasePool.execute(
            'ALTER TABLE users ADD COLUMN username VARCHAR(50) NULL'
        );
    }
    if (!existingColumns.has('school')) {
        await databasePool.execute(
            'ALTER TABLE users ADD COLUMN school VARCHAR(255) NULL'
        );
    }
    if (!existingColumns.has('is_admin')) {
        await databasePool.execute(
            'ALTER TABLE users ADD COLUMN is_admin TINYINT(1) NOT NULL DEFAULT 0'
        );
    }

    await databasePool.execute(
        'ALTER TABLE users MODIFY COLUMN email VARCHAR(255) NULL'
    );

    const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim();
    if (configuredAdminEmail) {
        await databasePool.execute(
            'UPDATE users SET is_admin = 1 WHERE LOWER(email) = LOWER(?)',
            [configuredAdminEmail]
        );
    }

    await databasePool.execute(
        `UPDATE users SET username = CONCAT('user-', REPLACE(LEFT(id, 8), '-', ''))
         WHERE username IS NULL OR username = ''`
    );

    const [indexes] = await databasePool.execute(
        `SELECT INDEX_NAME FROM information_schema.STATISTICS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND INDEX_NAME = 'users_username_unique'`
    );
    if (indexes.length === 0) {
        await databasePool.execute(
            'ALTER TABLE users ADD UNIQUE INDEX users_username_unique (username)'
        );
    }
}

// Export pool and initialize method
pool = createPool();
module.exports = { pool, initialize };
