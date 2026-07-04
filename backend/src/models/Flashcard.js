const mongoose = require('mongoose');

/**
 * Flashcard Schema - Stores flashcards with flip animation data
 */
const cardSchema = new mongoose.Schema({
  front: {
    type: String,
    required: [true, 'Front content is required']
  },
  back: {
    type: String,
    required: [true, 'Back content is required']
  }
});

const flashcardSchema = new mongoose.Schema({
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
  topic: {
    type: String,
    required: true,
    trim: true
  },
  cards: [cardSchema]
}, {
  timestamps: true
});

flashcardSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Flashcard', flashcardSchema);
