const { QueryTypes } = require('sequelize');
const UserArtworkProgress = require('./UserArtworkProgress');
const sequelize = require('./sequelize');

async function getProgress(userId) {
    const records = await UserArtworkProgress.findAll({
        where: { userId },
        attributes: ['artworkId', 'answered', 'collected', 'firstTryCorrect']
    });

    return {
        collectedIds: records.filter((record) => record.collected).map((record) => record.artworkId),
        answeredIds: records.filter((record) => record.answered).map((record) => record.artworkId),
        firstTryCorrectIds: records
            .filter((record) => record.firstTryCorrect)
            .map((record) => record.artworkId)
    };
}

async function requireArtworkIds(ids) {
    if (!Array.isArray(ids) || !ids.every((id) => typeof id === 'string' && id.length > 0)) {
        throw new Error('Progress IDs must be arrays of non-empty strings');
    }

    if (ids.length === 0) {
        return;
    }

    const existing = await sequelize.query('SELECT id FROM artworks WHERE id IN (:ids)', {
        replacements: { ids },
        type: QueryTypes.SELECT
    });
    const existingIds = new Set(existing.map((row) => row.id));
    const unknownId = ids.find((id) => !existingIds.has(id));
    if (unknownId) {
        throw new Error(`Unknown artwork ID: ${unknownId}`);
    }
}

async function recordAnswer(userId, artworkId, isCorrect) {
    if (typeof artworkId !== 'string' || artworkId.trim() === '' || typeof isCorrect !== 'boolean') {
        throw new Error('Artwork ID and a boolean correctness value are required');
    }
    await requireArtworkIds([artworkId]);

    await sequelize.transaction(async (transaction) => {
        const record = await UserArtworkProgress.findOne({
            where: { userId, artworkId },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (record) {
            await record.update({
                answered: true,
                collected: record.collected || isCorrect,
                firstTryCorrect: record.firstTryCorrect || (!record.answered && isCorrect)
            }, { transaction });
        } else {
            await UserArtworkProgress.create({
                userId,
                artworkId,
                answered: true,
                collected: isCorrect,
                firstTryCorrect: isCorrect
            }, { transaction });
        }
    });

    return getProgress(userId);
}

async function importProgress(userId, data) {
    const { collectedIds, answeredIds, firstTryCorrectIds } = data || {};
    await Promise.all([
        requireArtworkIds(collectedIds),
        requireArtworkIds(answeredIds),
        requireArtworkIds(firstTryCorrectIds)
    ]);

    const collected = new Set(collectedIds);
    const answered = new Set(answeredIds);
    const firstTryCorrect = new Set(firstTryCorrectIds);
    if (
        [...collected].some((id) => !answered.has(id)) ||
        [...firstTryCorrect].some((id) => !collected.has(id))
    ) {
        throw new Error('Progress data is inconsistent');
    }

    await sequelize.transaction(async (transaction) => {
        for (const artworkId of answered) {
            const record = await UserArtworkProgress.findOne({
                where: { userId, artworkId },
                transaction,
                lock: transaction.LOCK.UPDATE
            });
            const importedCollected = collected.has(artworkId);
            const importedFirstTry = firstTryCorrect.has(artworkId);

            if (record) {
                await record.update({
                    answered: true,
                    collected: record.collected || importedCollected,
                    firstTryCorrect: record.firstTryCorrect || importedFirstTry
                }, { transaction });
            } else {
                await UserArtworkProgress.create({
                    userId,
                    artworkId,
                    answered: true,
                    collected: importedCollected,
                    firstTryCorrect: importedFirstTry
                }, { transaction });
            }
        }
    });

    return getProgress(userId);
}

async function resetProgress(userId) {
    await UserArtworkProgress.destroy({ where: { userId } });
    return getProgress(userId);
}

module.exports = { getProgress, recordAnswer, importProgress, resetProgress };
