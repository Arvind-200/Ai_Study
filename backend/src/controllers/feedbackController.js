const Feedback = require('../models/Feedback');

/**
 * @desc    Submit feedback
 * @route   POST /api/feedback
 */
const submitFeedback = async (req, res, next) => {
  try {
    const { type, subject, message, rating } = req.body;
    const feedback = await Feedback.create({
      userId: req.user._id,
      type,
      subject,
      message,
      rating
    });
    res.status(201).json(feedback);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's own feedback
 * @route   GET /api/feedback
 */
const getMyFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(feedback);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitFeedback,
  getMyFeedback
};
