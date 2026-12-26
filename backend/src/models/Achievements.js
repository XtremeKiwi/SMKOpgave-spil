const { QueryTypes } = require('sequelize');
const { v4: uuidv4 } = require('uuid');
const AchievementRecord = require('./AchievementRecord');
const UserArtworkProgress = require('./UserArtworkProgress');
const sequelize = require('./sequelize');

async function createAchievement(data) {
    if (!data?.name || !data.description || !data.requirements) {
        throw new Error('Name, description, and requirements are required');
    }

    return AchievementRecord.create({
        ...data,
        id: data.id || uuidv4(),
        iconPath: data.iconPath || data.icon_path || null
    });
}

async function getAllAchievements() {
    return AchievementRecord.findAll({ order: [['points', 'DESC'], ['name', 'ASC']] });
}

async function getAchievementById(id) {
    return AchievementRecord.findByPk(id);
}

async function updateAchievement(data, id) {
    if (!id || typeof id !== 'string') {
        throw new Error('Invalid achievement ID');
    }
    if (!data?.name || !data.description || !data.requirements) {
        throw new Error('Name, description, and requirements are required');
    }

    const achievement = await getAchievementById(id);
    if (!achievement) {
        return null;
    }

    await achievement.update({
        ...data,
        iconPath: data.iconPath || data.icon_path || null
    });
    return achievement;
}

async function deleteAchievement(id) {
    return (await AchievementRecord.destroy({ where: { id } })) > 0;
}

async function getUserAchievements(userId) {
    const [achievements, progressRows, artworkTotal] = await Promise.all([
        getAllAchievements(),
        UserArtworkProgress.findAll({
            where: { userId },
            attributes: ['artworkId', 'answered', 'collected', 'firstTryCorrect']
        }),
        sequelize.query('SELECT COUNT(*) AS count FROM artworks', {
            type: QueryTypes.SELECT
        })
    ]);

    const collectedIds = progressRows.filter((row) => row.collected).map((row) => row.artworkId);
    const firstTryCorrect = progressRows.some((row) => row.firstTryCorrect);
    const totalArtworks = Number(artworkTotal[0].count);
    const categoryCounts = new Map();

    if (collectedIds.length > 0) {
        const artworkRows = await sequelize.query(
            'SELECT id, question_category AS category FROM artworks WHERE id IN (:ids)',
            {
                replacements: { ids: collectedIds },
                type: QueryTypes.SELECT
            }
        );
        for (const artwork of artworkRows) {
            categoryCounts.set(artwork.category, (categoryCounts.get(artwork.category) || 0) + 1);
        }
    }

    const maxCategoryCount = Math.max(0, ...categoryCounts.values());
    const categoryAchievementCounts = progressRows.reduce((count, row) => {
        return count + (row.collected ? 1 : 0);
    }, 0);

    return achievements.map((achievement) => {
        const requirement = achievement.requirements || {};
        let current = 0;
        let target = 1;
        let unlocked = false;

        if (requirement.type === 'category_collected') {
            current = categoryCounts.get(requirement.category) || 0;
            target = Number(requirement.target) || 3;
            unlocked = current >= target;
        } else if (requirement.type === 'any_category_collected') {
            current = maxCategoryCount;
            target = Number(requirement.target) || 3;
            unlocked = current >= target;
        } else if (requirement.type === 'all_collected') {
            current = categoryAchievementCounts;
            target = totalArtworks;
            unlocked = current === target && target > 0;
        } else if (requirement.type === 'first_try_any') {
            current = firstTryCorrect ? 1 : 0;
            unlocked = firstTryCorrect;
        }

        return {
            id: achievement.id,
            icon: achievement.iconPath || '',
            name: achievement.name,
            description: achievement.description,
            progress: `${Math.min(current, target)}/${target}`,
            unlocked
        };
    });
}

module.exports = {
    createAchievement,
    getAllAchievements,
    getAchievementById,
    updateAchievement,
    deleteAchievement,
    getUserAchievements
};
