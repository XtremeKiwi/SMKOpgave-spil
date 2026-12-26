const { pool } = require('./Database');

// Inline UUID v4 generator function
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

async function createEvent(req) {
    const { id, title, description, dateTime, tournamentId } = req;
    
    if (!title) {
        throw new Error('Title is required');
    }
    
    const eventId = id || generateUUID();
    await pool.execute(
        'INSERT INTO events (id, title, description, date_time, tournament_id) VALUES (?, ?, ?, ?, ?)',
        [eventId, title, description, dateTime || null, tournamentId || null]
    );
    return getEventById(eventId);
}

async function getAllEvents() {
    const [rows] = await pool.execute('SELECT * FROM events ORDER BY date_time DESC');
    return rows.map(row => ({
        ...row,
        date_time: row.date_time || null
    }));
}

async function getEventById(id) {
    if (!id || typeof id !== 'string') {
        throw new Error('Invalid event ID');
    }
    
    const [rows] = await pool.execute('SELECT * FROM events WHERE id = ?', [id]);
    if (!rows[0]) return null;
    
    return {
        ...rows[0],
        date_time: rows[0].date_time || null
    };
}

async function updateEvent(req, id) {
    if (!id || typeof id !== 'string') {
        throw new Error('Invalid event ID');
    }
    
    const { title, description, dateTime, tournamentId } = req;
    
    await pool.execute(
        'UPDATE events SET title = ?, description = ?, date_time = ?, tournament_id = ? WHERE id = ?',
        [title, description, dateTime || null, tournamentId || null, id]
    );
    return getEventById(id);
}

async function deleteEvent(id) {
    if (!id || typeof id !== 'string') {
        throw new Error('Invalid event ID');
    }
    
    const [result] = await pool.execute('DELETE FROM events WHERE id = ?', [id]);
    return result.affectedRows > 0;
}

module.exports = { 
    createEvent, 
    getAllEvents, 
    getEventById, 
    updateEvent, 
    deleteEvent 
};
