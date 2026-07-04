const mongoose = require('mongoose');

/**
 * Note Schema - Stores study notes with file attachments
 */
const noteSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    default: ''
  },
  fileType: {
    type: String,
    enum: ['pdf', 'docx', 'txt', 'manual', null],
    default: null
  },
  fileUrl: {
    type: String,
    default: null
  },
  fileOriginalName: {
    type: String,
    default: null
  },
  fileSize: {
    type: Number,
    default: 0
  },
  aiSummary: {
    type: String,
    default: null
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  isFavorite: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Compound index for efficient user notes queries
noteSchema.index({ userId: 1, createdAt: -1 });
// Text index for search
noteSchema.index({ title: 'text', content: 'text', tags: 'text' });

module.exports = mongoose.model('Note', noteSchema);
