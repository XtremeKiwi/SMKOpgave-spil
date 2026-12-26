const { pool } = require('./Database');

// Inline UUID v4 generator function
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

async function createTournament(req) {
    const { id, title, description, startDate, endDate, maxParticipants, prizePool } = req;
    
    if (!title) {
        throw new Error('Title is required');
    }
    
    const tournamentId = id || generateUUID();
    await pool.execute(
        'INSERT INTO tournaments (id, title, description, start_date, end_date, max_participants, prize_pool) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [tournamentId, title, description, startDate || null, endDate || null, maxParticipants ?? null, prizePool ?? 0]
    );
    return getTournamentById(tournamentId);
}

async function getAllTournaments() {
    const [rows] = await pool.execute('SELECT * FROM tournaments ORDER BY created_at DESC');
    return rows.map(row => ({
        ...row,
        start_date: row.start_date || null,
        end_date: row.end_date || null
    }));
}

async function getSchoolStandings() {
    const [rows] = await pool.execute(
        `SELECT u.school,
                COALESCE(SUM(CASE WHEN p.collected = 1 THEN a.points ELSE 0 END), 0) AS score,
                COUNT(DISTINCT u.id) AS participants
         FROM users u
         LEFT JOIN user_artwork_progress p ON p.user_id = u.id
         LEFT JOIN artworks a ON a.id = p.artwork_id
         WHERE u.school IS NOT NULL AND u.school <> ''
         GROUP BY u.school
         ORDER BY score DESC, u.school ASC`
    );
    return rows.map((row) => ({
        ...row,
        score: Number(row.score),
        participants: Number(row.participants)
    }));
}

async function getTournamentById(id) {
    if (!id || typeof id !== 'string') {
        throw new Error('Invalid tournament ID');
    }
    
    const [rows] = await pool.execute('SELECT * FROM tournaments WHERE id = ?', [id]);
    if (!rows[0]) return null;
    
    return {
        ...rows[0],
        start_date: rows[0].start_date || null,
        end_date: rows[0].end_date || null
    };
}

async function updateTournament(req, id) {
    if (!id || typeof id !== 'string') {
        throw new Error('Invalid tournament ID');
    }
    
    const { title, description, startDate, endDate, maxParticipants, prizePool } = req;
    
    await pool.execute(
        'UPDATE tournaments SET title = ?, description = ?, start_date = ?, end_date = ?, max_participants = ?, prize_pool = ? WHERE id = ?',
        [title, description, startDate || null, endDate || null, maxParticipants ?? null, prizePool ?? 0, id]
    );
    return getTournamentById(id);
}

async function deleteTournament(id) {
    if (!id || typeof id !== 'string') {
        throw new Error('Invalid tournament ID');
    }
    
    const [result] = await pool.execute('DELETE FROM tournaments WHERE id = ?', [id]);
    return result.affectedRows > 0;
}

module.exports = { 
    createTournament, 
    getAllTournaments, 
    getSchoolStandings,
    getTournamentById, 
    updateTournament, 
    deleteTournament 
};
