const bcrypt = require('bcryptjs');
const { pool } = require('./Database');

// Inline UUID v4 generator function
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

class User {
    constructor(id, email, password, username, school, isAdmin = false) {
        this.id = id;
        this.email = email;
        this.password = password;
        this.username = username;
        this.school = school;
        this.isAdmin = isAdmin;
    }
}

async function createUser(req) {
    const { password: plainPassword } = req;
    const username = typeof req.username === 'string' ? req.username.trim() : '';
    const school = typeof req.school === 'string' ? req.school.trim() : '';
    
    if (!plainPassword || !username || !school) {
        throw new Error('Password, username, and school are required');
    }
    if (username.length > 50 || school.length > 255) {
        throw new Error('Username must be at most 50 characters and school at most 255 characters');
    }
    if (plainPassword.length < 8) {
        throw new Error('Password must be at least 8 characters');
    }
    
    const hashedPassword = bcrypt.hashSync(plainPassword, 10);
    const [existingUsername] = await pool.execute(
        'SELECT id FROM users WHERE username = ?',
        [username]
    );
    if (existingUsername.length > 0) {
        throw new Error('Username already in use');
    }

    const normalizedEmail = typeof req.email === 'string' && req.email.trim()
        ? req.email.trim()
        : null;
    const isAdmin = Boolean(
        normalizedEmail &&
        process.env.ADMIN_EMAIL &&
        normalizedEmail.toLowerCase() === process.env.ADMIN_EMAIL.trim().toLowerCase()
    );
    const user = new User(generateUUID(), normalizedEmail, hashedPassword, username, school, isAdmin);
    
    await pool.execute(
        'INSERT INTO users (id, email, password, username, school, is_admin) VALUES (?, ?, ?, ?, ?, ?)',
        [user.id, user.email, user.password, user.username, user.school, user.isAdmin ? 1 : 0]
    );
    
    return user;
}

async function getUserById(id) {
    if (!id || typeof id !== 'string') {
        throw new Error('Invalid user ID');
    }
    
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0] || null;
}

async function getUserByEmail(email) {
    if (!email || typeof email !== 'string') {
        throw new Error('Email must be a string');
    }
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
}

async function getUserByUsername(username) {
    if (!username || typeof username !== 'string') {
        throw new Error('Username must be a string');
    }

    const [rows] = await pool.execute('SELECT * FROM users WHERE username = ?', [username.trim()]);
    return rows[0] || null;
}

function verifyPassword(plainPassword, hashedPassword) {
    if (!plainPassword || !hashedPassword) {
        return false;
    }
    return bcrypt.compareSync(plainPassword, hashedPassword);
}

module.exports = { User, createUser, getUserById, getUserByEmail, getUserByUsername, verifyPassword };
