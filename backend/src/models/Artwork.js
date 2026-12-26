const { pool } = require('./Database');

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function parseJson(value) {
    return typeof value === 'string' ? JSON.parse(value) : value;
}

function mapArtwork(row) {
    const objectNumber = row.object_number || '';
    const title = row.title || '';
    const artist = row.artist || '';

    return {
        id: row.id,
        objectNumber,
        title,
        artist,
        productionPeriod: row.production_period || '',
        category: row.question_category || '',
        points: Number(row.points ?? 10),
        clue: row.clue || '',
        imageUrl: row.image_url || '',
        imageAlt: [title, artist].filter(Boolean).join(' af '),
        artworkSourceUrl: objectNumber
            ? `https://open.smk.dk/artwork/image/${encodeURIComponent(objectNumber)}`
            : '',
        metadataSourceUrl: row.metadata_source_url || '',
        imageSourceUrl: row.image_source_url || '',
        imageRights: parseJson(row.image_rights) || { label: '', url: '', attribution: '' },
        question: {
            prompt: row.question_text,
            options: parseJson(row.question_options) || [],
            correctOptionId: row.correct_option_id || ''
        }
    };
}

async function createArtwork(req) {
    const {
        id,
        questionPrompt,
        question,
        questionOptions,
        options,
        correctOptionId,
        category,
        points,
        objectNumber,
        title,
        artist,
        productionPeriod,
        imageUrl,
        metadataSourceUrl,
        imageSourceUrl,
        imageRights,
        clue
    } = req || {};
    const artworkId = id || generateUUID();
    const questionText = questionPrompt || question;
    const questionOptionsValue = questionOptions || options;
    const artwork = {
        id: artworkId,
        question: questionText,
        category,
        options: questionOptionsValue,
        correctOptionId: correctOptionId || null,
        points: points ?? 10,
        objectNumber: objectNumber || null,
        title: title || null,
        artist: artist || null,
        productionPeriod: productionPeriod || null,
        imageUrl: imageUrl || null,
        metadataSourceUrl: metadataSourceUrl || null,
        imageSourceUrl: imageSourceUrl || null,
        imageRights: imageRights || null,
        clue: clue || null
    };
    
    if (!artwork.question || !artwork.category || !artwork.options) {
        throw new Error('Question, category, and options are required');
    }
    
    await pool.execute(
        `INSERT INTO artworks (id, question_text, question_category, question_options, correct_option_id, points, object_number, title, artist, production_period, image_url, metadata_source_url, image_source_url, image_rights, clue) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [artwork.id, artwork.question, artwork.category, JSON.stringify(artwork.options), artwork.correctOptionId, artwork.points, artwork.objectNumber, artwork.title, artwork.artist, artwork.productionPeriod, artwork.imageUrl, artwork.metadataSourceUrl, artwork.imageSourceUrl, artwork.imageRights ? JSON.stringify(artwork.imageRights) : null, artwork.clue]
    );
    return getArtworkById(artwork.id);
}

async function getAllArtworks() {
    const [rows] = await pool.execute('SELECT * FROM artworks ORDER BY created_at DESC');
    return rows.map(mapArtwork);
}

async function getArtworkById(id) {
    if (!id || typeof id !== 'string') {
        throw new Error('Invalid artwork ID');
    }
    
    const [rows] = await pool.execute('SELECT * FROM artworks WHERE id = ?', [id]);
    if (!rows[0]) return null;
    
    return mapArtwork(rows[0]);
}

async function updateArtwork(req, id) {
    if (!id || typeof id !== 'string') {
        throw new Error('Invalid artwork ID');
    }
    
    const { 
        questionPrompt, question, questionOptions, options, category, correctOptionId, points,
        objectNumber, title, artist, productionPeriod, imageUrl, 
        metadataSourceUrl, imageSourceUrl, imageRights, clue
    } = req || {};
    const questionText = questionPrompt || question;
    const questionOptionsValue = questionOptions || options;

    if (!questionText || !category || !questionOptionsValue) {
        throw new Error('Question, category, and options are required');
    }
    
    await pool.execute(
        `UPDATE artworks SET 
            question_text = ?, question_category = ?, question_options = ?, correct_option_id = ?, points = ?,
            object_number = ?, title = ?, artist = ?, production_period = ?, 
            image_url = ?, metadata_source_url = ?, image_source_url = ?, 
            image_rights = ?, clue = ?
         WHERE id = ?`,
        [questionText, category, JSON.stringify(questionOptionsValue), correctOptionId || null, points ?? 10,
         objectNumber || null, title || null, artist || null, productionPeriod || null,
         imageUrl || null, metadataSourceUrl || null, imageSourceUrl || null,
         imageRights ? JSON.stringify(imageRights) : null, clue || null, id]
    );
    return getArtworkById(id);
}

async function deleteArtwork(id) {
    if (!id || typeof id !== 'string') {
        throw new Error('Invalid artwork ID');
    }
    
    const [result] = await pool.execute('DELETE FROM artworks WHERE id = ?', [id]);
    return result.affectedRows > 0;
}

module.exports = { 
    createArtwork, 
    getAllArtworks, 
    getArtworkById, 
    updateArtwork, 
    deleteArtwork 
};
