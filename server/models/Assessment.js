const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Assessment = sequelize.define('Assessment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  skill_area: {
    type: DataTypes.STRING(100)
  },
  questions: {
    type: DataTypes.JSON,
    allowNull: false
  },
  user_answers: {
    type: DataTypes.JSON
  },
  score: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0
  },
  total_questions: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  correct_answers: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('pending', 'in_progress', 'completed'),
    defaultValue: 'pending'
  },
  started_at: {
    type: DataTypes.DATE
  },
  completed_at: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'assessments',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

module.exports = Assessment;
