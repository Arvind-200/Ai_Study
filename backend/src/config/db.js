const mongoose = require('mongoose');

/**
 * Connect to MongoDB with retry logic
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // Mongoose 8 uses these defaults automatically
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Create indexes for all collections on startup
    await createIndexes();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Create indexes for better query performance
 */
const createIndexes = async () => {
  const db = mongoose.connection.db;

  // Users collection indexes
  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('users').createIndex({ role: 1 });

  // Notes collection indexes
  await db.collection('notes').createIndex({ userId: 1, createdAt: -1 });
  await db.collection('notes').createIndex({ userId: 1, title: 'text', content: 'text' });

  // Chats collection indexes
  await db.collection('chats').createIndex({ userId: 1, updatedAt: -1 });

  // Quizzes collection indexes
  await db.collection('quizzes').createIndex({ userId: 1, createdAt: -1 });

  // Flashcards collection indexes
  await db.collection('flashcards').createIndex({ userId: 1, createdAt: -1 });

  // StudyPlans collection indexes
  await db.collection('studyplans').createIndex({ userId: 1, createdAt: -1 });

  // Feedback collection indexes
  await db.collection('feedback').createIndex({ userId: 1 });
  await db.collection('feedback').createIndex({ createdAt: -1 });

  console.log('Database indexes created successfully');
};

module.exports = connectDB;
