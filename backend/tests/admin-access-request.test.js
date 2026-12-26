const mockCreateUser = jest.fn();
const mockAdminRequestCreate = jest.fn();

jest.mock('../src/models/User', () => ({
    createUser: (...args) => mockCreateUser(...args),
    getUserByEmail: jest.fn(),
    verifyPassword: jest.fn()
}));
jest.mock('../src/models/AdminAccessRequest', () => ({
    create: (...args) => mockAdminRequestCreate(...args)
}));

const jwt = require('jsonwebtoken');
const { register } = require('../src/models/Auth');

beforeEach(() => {
    jest.clearAllMocks();
    mockCreateUser.mockResolvedValue({ id: 'user-1', email: 'person@example.com' });
});

test('stores an admin-access request without granting an admin role', async () => {
    const result = await register({
        email: 'person@example.com',
        password: 'password',
        adminAccessRequested: true
    });

    expect(mockAdminRequestCreate).toHaveBeenCalledWith({ userId: 'user-1' });
    expect(result.adminAccessRequested).toBe(true);
    expect(result.user).not.toHaveProperty('role');
    expect(jwt.verify(result.token, process.env.JWT_SECRET || 'your-secret-key-change-in-production'))
        .not.toHaveProperty('role');
});

test('does not create an admin-access request by default', async () => {
    const result = await register({ email: 'person@example.com', password: 'password' });

    expect(mockAdminRequestCreate).not.toHaveBeenCalled();
    expect(result.adminAccessRequested).toBe(false);
});
