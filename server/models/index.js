const User = require('./User');
const Resume = require('./Resume');
const SkillGap = require('./SkillGap');
const Assessment = require('./Assessment');
const Progress = require('./Progress');

// Define Associations
User.hasMany(Resume, { foreignKey: 'user_id', as: 'resumes' });
Resume.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(SkillGap, { foreignKey: 'user_id', as: 'skillGaps' });
SkillGap.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Resume.hasMany(SkillGap, { foreignKey: 'resume_id', as: 'skillGaps' });
SkillGap.belongsTo(Resume, { foreignKey: 'resume_id', as: 'resume' });

User.hasMany(Assessment, { foreignKey: 'user_id', as: 'assessments' });
Assessment.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Progress, { foreignKey: 'user_id', as: 'progress' });
Progress.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = { User, Resume, SkillGap, Assessment, Progress };
