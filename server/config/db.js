const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('placement_system', 'root', 'yaseen', {
  host: 'localhost',
  dialect: 'mysql',
  port: 3306,
  logging: false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL connected successfully');
  } catch (error) {
    console.error('❌ MySQL connection failed:', error.message);
    console.log('ℹ️  Please configure your MySQL credentials in server/config/db.js');
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
