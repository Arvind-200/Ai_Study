const User = require('../models/User');
const Note = require('../models/Note');
const Chat = require('../models/Chat');
const Quiz = require('../models/Quiz');
const Flashcard = require('../models/Flashcard');
const Feedback = require('../models/Feedback');

/**
 * @desc    Get admin dashboard statistics
 * @route   GET /api/admin/stats
 */
const getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalNotes, totalChats, totalQuizzes, totalFlashcards, totalFeedback] =
      await Promise.all([
        User.countDocuments(),
        Note.countDocuments(),
        Chat.countDocuments(),
        Quiz.countDocuments(),
        Flashcard.countDocuments(),
        Feedback.countDocuments()
      ]);

    const recentUsers = await User.find()
      .select('name email role createdAt isActive')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentFeedback = await Feedback.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    // Aggregation: notes per user
    const notesPerUser = await Note.aggregate([
      { $group: { _id: '$userId', count: { $sum: 1 } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      { $project: { 'user.name': 1, 'user.email': 1, count: 1 } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      totalUsers,
      totalNotes,
      totalChats,
      totalQuizzes,
      totalFlashcards,
      totalFeedback,
      recentUsers,
      recentFeedback,
      notesPerUser
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all users (admin)
 * @route   GET /api/admin/users
 */
const getUsers = async (req, res, next) => {
  try {
    const { search, role, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (role) query.role = role;

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await User.countDocuments(query);

    res.json({ users, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single user details (admin)
 * @route   GET /api/admin/users/:id
 */
const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const [notes, chats, quizzes] = await Promise.all([
      Note.countDocuments({ userId: user._id }),
      Chat.countDocuments({ userId: user._id }),
      Quiz.countDocuments({ userId: user._id })
    ]);

    res.json({ user, stats: { notes, chats, quizzes } });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle user active status
 * @route   PUT /api/admin/users/:id/toggle-status
 */
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete user account (admin)
 * @route   DELETE /api/admin/users/:id
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // Clean up user data
    await Promise.all([
      Note.deleteMany({ userId: user._id }),
      Chat.deleteMany({ userId: user._id }),
      Quiz.deleteMany({ userId: user._id }),
      Flashcard.deleteMany({ userId: user._id })
    ]);

    res.json({ message: 'User and all associated data deleted' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all feedback (admin)
 * @route   GET /api/admin/feedback
 */
const getFeedback = async (req, res, next) => {
  try {
    const { status, type, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status) query.status = status;
    if (type) query.type = type;

    const feedback = await Feedback.find(query)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Feedback.countDocuments(query);

    // Aggregation for feedback stats
    const feedbackStats = await Feedback.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    res.json({ feedback, total, page: Number(page), pages: Math.ceil(total / limit), feedbackStats });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update feedback status (admin)
 * @route   PUT /api/admin/feedback/:id
 */
const updateFeedback = async (req, res, next) => {
  try {
    const { status } = req.body;
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('userId', 'name email');

    if (!feedback) {
      res.status(404);
      throw new Error('Feedback not found');
    }

    res.json(feedback);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all notes (admin)
 * @route   GET /api/admin/notes
 */
const getNotes = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const notes = await Note.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Note.countDocuments();

    res.json({ notes, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStats,
  getUsers,
  getUser,
  toggleUserStatus,
  deleteUser,
  getFeedback,
  updateFeedback,
  getNotes
};
