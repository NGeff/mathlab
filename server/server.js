require('dotenv').config();
const http = require('http');
const app = require('./app');
const { initializeSocket } = require('./socket');
const connectDB = require('./config/database');
const User = require('./models/User');
const Subject = require('./models/Subject');
const { USER_ROLES, VERIFICATION_STATUS } = require('./config/constants');
const path = require('path');
const fs = require('fs');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    const adminExists = await User.findOne({ role: USER_ROLES.ADMIN });
    if (!adminExists && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      await User.create({
        name: process.env.ADMIN_NAME || 'Administrator',
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        role: USER_ROLES.ADMIN,
        verification: { status: VERIFICATION_STATUS.APPROVED },
      });
      console.log('✅ Initial admin account created');
    }

    const subjectCount = await Subject.countDocuments();
    if (subjectCount === 0) {
      console.log('⚠️  No subjects found. Run "npm run seed" to populate initial data.');
    } else {
      console.log(`✅ ${subjectCount} subjects available`);
    }

    const clientDistPath = path.join(__dirname, '../client/dist');
    const frontendBuilt = fs.existsSync(path.join(clientDistPath, 'index.html'));

    const server = http.createServer(app);
    initializeSocket(server);

    server.listen(PORT, '0.0.0.0', () => {
      console.log('\n' + '='.repeat(50));
      console.log('🧮 MATHLAB SERVER STARTED');
      console.log('='.repeat(50));
      console.log(`📡 API:        http://localhost:${PORT}/api`);
      console.log(`🏥 Health:     http://localhost:${PORT}/api/health`);
      console.log(`🔌 WebSocket:  ws://localhost:${PORT}`);
      
      if (frontendBuilt) {
        console.log(`🌐 Frontend:   http://localhost:${PORT}`);
        console.log('✅ Frontend build detected and being served');
      } else {
        console.log('');
        console.log('⚠️  Frontend build NOT found!');
        console.log('   Run: npm run build (in /client folder)');
        console.log('   Or:  npm run deploy (from root folder)');
      }
      
      console.log('');
      console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔒 Trust Proxy: ${process.env.NODE_ENV === 'production' ? 'enabled' : 'disabled'}`);
      console.log('='.repeat(50) + '\n');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err.message);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
  process.exit(1);
});

startServer();