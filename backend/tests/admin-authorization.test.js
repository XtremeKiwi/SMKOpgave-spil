const mockPoolExecute = jest.fn();
const mockVerifyAuth = jest.fn((req, res, next) => {
    req.user = { id: 'user-1' };
    next();
});

jest.mock('../src/models/Database', () => ({
    pool: { execute: (...args) => mockPoolExecute(...args) }
}));
jest.mock('../src/middleware/requireAuth', () => (...args) => mockVerifyAuth(...args));

const requireAdmin = require('../src/middleware/requireAdmin');

function createResponse() {
    return {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        }
    };
}

beforeEach(() => {
    jest.clearAllMocks();
});

test('rejects authenticated non-admin users', async () => {
    mockPoolExecute.mockResolvedValue([[{ is_admin: 0 }]]);
    const response = createResponse();
    const next = jest.fn();

    await requireAdmin({}, response, next);

    expect(response.statusCode).toBe(403);
    expect(next).not.toHaveBeenCalled();
});

test('allows an admin after checking the current database role', async () => {
    mockPoolExecute.mockResolvedValue([[{ is_admin: 1 }]]);
    const response = createResponse();
    const next = jest.fn();

    await requireAdmin({}, response, next);

    expect(mockPoolExecute).toHaveBeenCalledWith(
        'SELECT is_admin FROM users WHERE id = ?',
        ['user-1']
    );
    expect(next).toHaveBeenCalledTimes(1);
});
