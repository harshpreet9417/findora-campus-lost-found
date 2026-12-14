const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/findora';
    const conn = await mongoose.connect(mongoUri);
    console.log(`[MongoDB] Connected successfully: ${conn.connection.host}`);

    // Backfill legacy item documents created before approvalStatus existed
    await mongoose.connection.db
      .collection('items')
      .updateMany({ approvalStatus: { $exists: false } }, { $set: { approvalStatus: 'approved' } });
  } catch (error) {
    console.error(`\n⚠️  [MongoDB Connection Warning]: ${error.message}`);
    console.error(
      '👉 Tip: Make sure your local MongoDB service is running, or set your MongoDB Atlas connection string in the .env file (MONGO_URI=mongodb+srv://...).\n'
    );
  }
};

module.exports = connectDB;

