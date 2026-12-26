const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

module.exports = sequelize.define('UserArtworkProgress', {
    userId: {
        type: DataTypes.STRING(36),
        field: 'user_id',
        primaryKey: true,
        references: {
            model: 'users',
            key: 'id'
        },
        onDelete: 'CASCADE'
    },
    artworkId: {
        type: DataTypes.STRING(255),
        field: 'artwork_id',
        primaryKey: true,
        references: {
            model: 'artworks',
            key: 'id'
        },
        onDelete: 'CASCADE'
    },
    answered: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    collected: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    firstTryCorrect: {
        type: DataTypes.BOOLEAN,
        field: 'first_try_correct',
        allowNull: false,
        defaultValue: false
    }
}, {
    tableName: 'user_artwork_progress',
    underscored: true
});
