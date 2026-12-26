const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

module.exports = sequelize.define('AdminAccessRequest', {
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
    status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'pending'
    }
}, {
    tableName: 'admin_access_requests',
    underscored: true
});
