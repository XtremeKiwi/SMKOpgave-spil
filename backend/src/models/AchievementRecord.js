const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

module.exports = sequelize.define('AchievementRecord', {
    id: {
        type: DataTypes.STRING(36),
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    requirements: {
        type: DataTypes.JSON,
        allowNull: false
    },
    points: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    category: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    iconPath: {
        type: DataTypes.STRING(255),
        field: 'icon_path'
    }
}, {
    tableName: 'achievements',
    timestamps: false
});
