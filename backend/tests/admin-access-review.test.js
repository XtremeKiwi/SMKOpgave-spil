const mockPoolExecute = jest.fn();
const mockFindByPk = jest.fn();
const mockRequestUpdate = jest.fn();
const mockQuery = jest.fn();
const mockCommit = jest.fn();
const mockRollback = jest.fn();
const mockTransaction = {
    LOCK: { UPDATE: 'UPDATE' },
    commit: mockCommit,
    rollback: mockRollback
};

jest.mock('../src/models/Database', () => ({
    pool: { execute: (...args) => mockPoolExecute(...args) }
}));
jest.mock('../src/models/User', () => ({
    createUser: jest.fn()
}));
jest.mock('../src/models/AdminAccessRequest', () => ({
    findByPk: (...args) => mockFindByPk(...args)
}));
jest.mock('../src/models/sequelize', () => ({
    transaction: () => mockTransaction,
    query: (...args) => mockQuery(...args)
}));

const { reviewAdminRequest } = require('../src/models/Admin');

beforeEach(() => {
    jest.clearAllMocks();
    mockFindByPk.mockResolvedValue({
        status: 'pending',
        update: mockRequestUpdate
    });
});

test('grants the admin role only when an admin approves a pending request', async () => {
    await expect(reviewAdminRequest('user-2', 'approved')).resolves.toEqual({
        userId: 'user-2',
        status: 'approved'
    });

    expect(mockQuery).toHaveBeenCalledWith(
        'UPDATE users SET is_admin = 1 WHERE id = :userId',
        { replacements: { userId: 'user-2' }, transaction: mockTransaction }
    );
    expect(mockRequestUpdate).toHaveBeenCalledWith(
        { status: 'approved' },
        { transaction: mockTransaction }
    );
    expect(mockCommit).toHaveBeenCalledTimes(1);
});

test('rejecting a request does not assign the admin role', async () => {
    await expect(reviewAdminRequest('user-2', 'rejected')).resolves.toEqual({
        userId: 'user-2',
        status: 'rejected'
    });

    expect(mockQuery).not.toHaveBeenCalled();
    expect(mockRequestUpdate).toHaveBeenCalledWith(
        { status: 'rejected' },
        { transaction: mockTransaction }
    );
});
