const jwt = require('jsonwebtoken');
const { getUserByUsername, verifyPassword, createUser } = require('./User');
const AdminAccessRequest = require('./AdminAccessRequest');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

class Auth {
    constructor(username, password) {
        this.username = username;
        this.password = password;
    }
}

async function register(req) {
    const user = await createUser(req);
    const adminAccessRequested = req.adminAccessRequested === true && !user.isAdmin;
    if (adminAccessRequested) {
        await AdminAccessRequest.create({ userId: user.id });
    }
    
    const token = jwt.sign(
        { id: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: '7d' }
    );
    
    return {
        message: 'User registered successfully',
        token,
        user: {
            id: user.id,
            email: user.email,
            username: user.username,
            school: user.school,
            isAdmin: Boolean(user.isAdmin) || Number(user.is_admin) === 1
        },
        adminAccessRequested
    };
}

async function login(req) {
    const auth = new Auth(req.username, req.password);
    
    const existingUser = await getUserByUsername(auth.username);
    if (!existingUser) {
        throw new Error('Invalid credentials');
    }
    
    if (!verifyPassword(auth.password, existingUser.password)) {
        throw new Error('Invalid credentials');
    }
    
    const token = jwt.sign(
        { id: existingUser.id, email: existingUser.email },
        JWT_SECRET,
        { expiresIn: '7d' }
    );
    
    return {
        message: 'Login successful',
        token,
        user: {
            id: existingUser.id,
            email: existingUser.email,
            username: existingUser.username,
            school: existingUser.school,
            isAdmin: Number(existingUser.is_admin) === 1
        }
    };
}

function verifyToken(token) {
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        return { id: decoded.id, email: decoded.email };
    } catch (error) {
        throw new Error('Invalid token');
    }
}

module.exports = {
    Auth,
    register,
    login,
    verifyToken,
    getUserByUsername,
    verifyPassword
};
