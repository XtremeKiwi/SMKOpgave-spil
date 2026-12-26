const mockProgressModel = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    destroy: jest.fn()
};
const mockAchievementModel = {
    findAll: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    findOrCreate: jest.fn(),
    destroy: jest.fn()
};
const mockSequelize = {
    query: jest.fn(),
    transaction: jest.fn(async (callback) => callback({ LOCK: { UPDATE: 'UPDATE' } }))
};

jest.mock('../src/models/UserArtworkProgress', () => mockProgressModel);
jest.mock('../src/models/AchievementRecord', () => mockAchievementModel);
jest.mock('../src/models/sequelize', () => mockSequelize);

const progress = require('../src/models/Progress');
const achievements = require('../src/models/Achievements');

beforeEach(() => {
    jest.clearAllMocks();
});

describe('account artwork progress', () => {
    test('records an answer and preserves first-try collection state', async () => {
        mockSequelize.query.mockResolvedValue([{ id: 'art-1' }]);
        mockProgressModel.findOne.mockResolvedValue(null);
        mockProgressModel.create.mockResolvedValue({});
        mockProgressModel.findAll.mockResolvedValue([
            { artworkId: 'art-1', answered: true, collected: true, firstTryCorrect: true }
        ]);

        await expect(progress.recordAnswer('user-1', 'art-1', true)).resolves.toEqual({
            collectedIds: ['art-1'],
            answeredIds: ['art-1'],
            firstTryCorrectIds: ['art-1']
        });
        expect(mockProgressModel.create).toHaveBeenCalledWith(
            expect.objectContaining({
                userId: 'user-1',
                artworkId: 'art-1',
                answered: true,
                collected: true,
                firstTryCorrect: true
            }),
            expect.objectContaining({ transaction: expect.any(Object) })
        );
    });

    test('rejects imported collected works that were never answered', async () => {
        await expect(progress.importProgress('user-1', {
            collectedIds: ['art-1'],
            answeredIds: [],
            firstTryCorrectIds: []
        })).rejects.toThrow('Progress data is inconsistent');
        expect(mockSequelize.transaction).not.toHaveBeenCalled();
    });
});

describe('achievement progress', () => {
    test('calculates requirement progress using database definitions and user records', async () => {
        mockAchievementModel.findAll.mockResolvedValue([
            {
                id: 'animal-lover',
                name: 'Dyreven',
                description: 'Collect three animal artworks.',
                iconPath: '/images/animal.jpg',
                requirements: { type: 'category_collected', category: 'Dyr', target: 3 }
            },
            {
                id: 'perfect-answer',
                name: 'Perfect Answer',
                description: 'Answer one correctly on the first try.',
                iconPath: '/images/perfect.png',
                requirements: { type: 'first_try_any' }
            }
        ]);
        mockProgressModel.findAll.mockResolvedValue([
            { artworkId: 'art-1', answered: true, collected: true, firstTryCorrect: true },
            { artworkId: 'art-2', answered: true, collected: true, firstTryCorrect: false }
        ]);
        mockSequelize.query.mockImplementation((sql) => {
            if (sql.includes('COUNT(*)')) return Promise.resolve([{ count: 3 }]);
            return Promise.resolve([
                { id: 'art-1', category: 'Dyr' },
                { id: 'art-2', category: 'Dyr' }
            ]);
        });

        await expect(achievements.getUserAchievements('user-1')).resolves.toEqual([
            expect.objectContaining({ id: 'animal-lover', progress: '2/3', unlocked: false }),
            expect.objectContaining({ id: 'perfect-answer', progress: '1/1', unlocked: true })
        ]);
    });
});
