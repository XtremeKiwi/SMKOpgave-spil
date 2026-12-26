const mockPoolExecute = jest.fn();
const mockFindOrCreate = jest.fn();

jest.mock('../src/models/Database', () => ({
    pool: { execute: (...args) => mockPoolExecute(...args) }
}));
jest.mock('../src/models/Artwork', () => ({
    createArtwork: jest.fn()
}));
jest.mock('../src/models/AchievementRecord', () => ({
    findOrCreate: (...args) => mockFindOrCreate(...args)
}));

const { seedAchievements } = require('../src/services/seedData');

beforeEach(() => {
    jest.clearAllMocks();
});

test('does not re-seed achievements after the initial seed state is recorded', async () => {
    mockPoolExecute
        .mockResolvedValueOnce([[{ id: 1 }]])
        .mockResolvedValueOnce([[{ count: 2 }]]);

    await expect(seedAchievements()).resolves.toBe(2);

    expect(mockFindOrCreate).not.toHaveBeenCalled();
    expect(mockPoolExecute).toHaveBeenCalledTimes(2);
});
