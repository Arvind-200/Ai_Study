const mongoose = require('mongoose');

/**
 * StudyPlan Schema - Stores generated study plans with daily goals
 */
const dailyGoalSchema = new mongoose.Schema({
  day: {
    type: Number,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  topics: [{
    type: String
  }],
  duration: {
    type: Number, // in minutes
    default: 60
  },
  isCompleted: {
    type: Boolean,
    default: false
  }
});

const studyPlanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  duration: {
    type: Number, // in days
    required: true
  },
  goals: [dailyGoalSchema],
  weeklyProgress: [{
    week: Number,
    completedGoals: { type: Number, default: 0 },
    totalGoals: { type: Number, default: 0 }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

studyPlanSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('StudyPlan', studyPlanSchema);
