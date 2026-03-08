const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Resume = sequelize.define('Resume', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  filename: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  file_path: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  raw_text: {
    type: DataTypes.TEXT('long')
  },
  parsed_skills: {
    type: DataTypes.JSON
  },
  placement_score: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0
  },
  score_breakdown: {
    type: DataTypes.JSON
  }
}, {
  tableName: 'resumes',
  timestamps: true,
  createdAt: 'uploaded_at',
  updatedAt: false
});

module.exports = Resume;
