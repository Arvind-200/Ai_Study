const Flashcard = require('../models/Flashcard');
const { generateContent } = require('../config/gemini');

/**
 * @desc    Get all flashcard sets for logged-in user
 * @route   GET /api/flashcards
 */
const getFlashcards = async (req, res, next) => {
  try {
    const flashcards = await Flashcard.find({ userId: req.user._id })
      .select('title topic cards createdAt')
      .sort({ createdAt: -1 });
    res.json(flashcards);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single flashcard set
 * @route   GET /api/flashcards/:id
 */
const getFlashcard = async (req, res, next) => {
  try {
    const flashcard = await Flashcard.findOne({ _id: req.params.id, userId: req.user._id });
    if (!flashcard) {
      res.status(404);
      throw new Error('Flashcard set not found');
    }
    res.json(flashcard);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate flashcards using AI for a given topic
 * @route   POST /api/flashcards/generate
 */
const generateFlashcards = async (req, res, next) => {
  try {
    const { topic, numCards = 10 } = req.body;

    if (!topic) {
      res.status(400);
      throw new Error('Topic is required');
    }

    const prompt = `Create ${numCards} flashcards for studying the topic "${topic}".
    Return ONLY a valid JSON array (no markdown, no code blocks) with this exact structure:
    [
      {
        "front": "Question or term on front",
        "back": "Answer or definition on back"
      }
    ]
    Make each flashcard educational and clear. Front should be a question/term, back should be the answer/definition.`;

    const response = await generateContent(prompt);
    let cards;

    try {
      const cleanedResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      cards = JSON.parse(cleanedResponse);
    } catch (parseError) {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        cards = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse flashcards from AI response');
      }
    }

    if (!Array.isArray(cards) || cards.length === 0) {
      throw new Error('Invalid flashcard data generated');
    }

    const flashcard = await Flashcard.create({
      userId: req.user._id,
      title: `${topic} Flashcards`,
      topic,
      cards
    });

    res.status(201).json(flashcard);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a custom flashcard set manually
 * @route   POST /api/flashcards
 */
const createFlashcard = async (req, res, next) => {
  try {
    const { title, topic, cards } = req.body;
    const flashcard = await Flashcard.create({
      userId: req.user._id,
      title,
      topic,
      cards
    });
    res.status(201).json(flashcard);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a flashcard set
 * @route   DELETE /api/flashcards/:id
 */
const deleteFlashcard = async (req, res, next) => {
  try {
    const flashcard = await Flashcard.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!flashcard) {
      res.status(404);
      throw new Error('Flashcard set not found');
    }
    res.json({ message: 'Flashcard set deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFlashcards,
  getFlashcard,
  generateFlashcards,
  createFlashcard,
  deleteFlashcard
};
