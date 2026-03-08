const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const SkillGap = sequelize.define('SkillGap', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  resume_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  missing_skills: {
    type: DataTypes.JSON
  },
  recommended_skills: {
    type: DataTypes.JSON
  },
  improvement_areas: {
    type: DataTypes.JSON
  },
  industry_match_score: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0
  }
}, {
  tableName: 'skill_gaps',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

module.exports = SkillGap;
