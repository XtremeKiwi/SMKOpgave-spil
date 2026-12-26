const { pool } = require('./Database');

async function addFriend(userId, username) {
    if (!userId || !username) {
        throw new Error('Username is required');
    }

    const [users] = await pool.execute('SELECT id FROM users WHERE username = ?', [username.trim()]);
    if (!users[0]) {
        throw new Error('User not found');
    }
    if (users[0].id === userId) {
        throw new Error('You cannot add yourself as a friend');
    }

    await pool.execute(
        'INSERT IGNORE INTO friends (user_id, friend_id) VALUES (?, ?)',
        [userId, users[0].id]
    );
    return getFriendById(userId, users[0].id);
}

async function getFriendById(userId, friendId) {
    const [rows] = await pool.execute(
        `SELECT u.id, u.username, u.school,
                COALESCE(SUM(CASE WHEN p.collected = 1 THEN a.points ELSE 0 END), 0) AS score
         FROM friends f
         JOIN users u ON u.id = f.friend_id
         LEFT JOIN user_artwork_progress p ON p.user_id = u.id
         LEFT JOIN artworks a ON a.id = p.artwork_id
         WHERE f.user_id = ? AND f.friend_id = ?
         GROUP BY u.id, u.username, u.school`,
        [userId, friendId]
    );
    return rows[0] ? { ...rows[0], score: Number(rows[0].score) } : null;
}

async function getFriends(userId) {
    const [rows] = await pool.execute(
        `SELECT u.id, u.username, u.school,
                COALESCE(SUM(CASE WHEN p.collected = 1 THEN a.points ELSE 0 END), 0) AS score
         FROM friends f
         JOIN users u ON u.id = f.friend_id
         LEFT JOIN user_artwork_progress p ON p.user_id = u.id
         LEFT JOIN artworks a ON a.id = p.artwork_id
         WHERE f.user_id = ?
         GROUP BY u.id, u.username, u.school
         ORDER BY u.username ASC`,
        [userId]
    );
    return rows.map((row) => ({ ...row, score: Number(row.score) }));
}

async function removeFriend(userId, friendId) {
    const [result] = await pool.execute(
        'DELETE FROM friends WHERE user_id = ? AND friend_id = ?',
        [userId, friendId]
    );
    return result.affectedRows > 0;
}

module.exports = { addFriend, getFriends, removeFriend };
