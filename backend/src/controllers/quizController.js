const Quiz = require('../models/Quiz');
const { generateContent } = require('../config/gemini');

/**
 * @desc    Get all quizzes for logged-in user
 * @route   GET /api/quizzes
 */
const getQuizzes = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({ userId: req.user._id })
      .select('title topic score totalQuestions isCompleted createdAt')
      .sort({ createdAt: -1 });
    res.json(quizzes);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single quiz
 * @route   GET /api/quizzes/:id
 */
const getQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, userId: req.user._id });
    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found');
    }
    res.json(quiz);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate a quiz using AI for a given topic
 * @route   POST /api/quizzes/generate
 */
const generateQuiz = async (req, res, next) => {
  try {
    const { topic, numQuestions = 5 } = req.body;

    if (!topic) {
      res.status(400);
      throw new Error('Topic is required');
    }

    const prompt = `Generate a multiple-choice quiz on the topic "${topic}" with ${numQuestions} questions.
    Return ONLY a valid JSON array (no markdown, no code blocks) with this exact structure:
    [
      {
        "question": "Question text?",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correctAnswer": 0
      }
    ]
    correctAnswer must be the 0-based index of the correct option.`;

    const response = await generateContent(prompt);
    let questions;

    try {
      // Parse the response - remove markdown code blocks if present
      const cleanedResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      questions = JSON.parse(cleanedResponse);
    } catch (parseError) {
      // If parsing fails, try extracting JSON from the response
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        questions = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse quiz questions from AI response');
      }
    }

    // Validate questions structure
    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error('Invalid quiz data generated');
    }

    const quiz = await Quiz.create({
      userId: req.user._id,
      title: `${topic} Quiz`,
      topic,
      questions,
      totalQuestions: questions.length
    });

    res.status(201).json(quiz);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit quiz answers and calculate score
 * @route   POST /api/quizzes/:id/submit
 */
const submitQuiz = async (req, res, next) => {
  try {
    const { answers } = req.body;
    const quiz = await Quiz.findOne({ _id: req.params.id, userId: req.user._id });

    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found');
    }

    if (quiz.isCompleted) {
      res.status(400);
      throw new Error('Quiz already completed');
    }

    // Calculate score
    let score = 0;
    quiz.questions.forEach((q, index) => {
      if (answers[index] === q.correctAnswer) {
        score++;
      }
    });

    quiz.score = score;
    quiz.userAnswers = answers;
    quiz.isCompleted = true;
    await quiz.save();

    res.json({
      score,
      totalQuestions: quiz.totalQuestions,
      percentage: Math.round((score / quiz.totalQuestions) * 100)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a quiz
 * @route   DELETE /api/quizzes/:id
 */
const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found');
    }
    res.json({ message: 'Quiz deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getQuizzes,
  getQuiz,
  generateQuiz,
  submitQuiz,
  deleteQuiz
};
