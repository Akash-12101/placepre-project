const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Progress = sequelize.define('Progress', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  metric_type: {
    type: DataTypes.ENUM('placement_score', 'assessment_score', 'skill_improvement', 'overall'),
    allowNull: false
  },
  metric_label: {
    type: DataTypes.STRING(100)
  },
  value: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false
  }
}, {
  tableName: 'progress',
  timestamps: true,
  createdAt: 'recorded_at',
  updatedAt: false
});

module.exports = Progress;
