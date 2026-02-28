const mongoose = require('mongoose');
const User = require('./models/User');

async function migrateDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    console.log('Starting database migration...');
    
    const users = await User.find({});
    let updated = 0;
    
    for (const user of users) {
      let needsUpdate = false;
      
      if (!user.refreshTokens) {
        user.refreshTokens = [];
        needsUpdate = true;
      }
      
      if (!user.preferences) {
        user.preferences = {
          emailNotifications: true,
          publicProfile: true,
          allowMessages: true,
          allowFollows: true,
          messageNotifications: true,
          groupAddPermission: 'everyone'
        };
        needsUpdate = true;
      }
      
      if (needsUpdate) {
        await user.save({ validateBeforeSave: false });
        updated++;
      }
    }
    
    console.log(`Migration completed! Updated ${updated} users.`);
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  require('dotenv').config();
  migrateDatabase();
}

module.exports = { migrateDatabase };