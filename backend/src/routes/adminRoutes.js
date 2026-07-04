const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getStats,
  getUsers,
  getUser,
  toggleUserStatus,
  deleteUser,
  getFeedback,
  updateFeedback,
  getNotes
} = require('../controllers/adminController');

// All admin routes require authentication and admin role
router.use(protect, authorize('admin'));

router.get('/stats', getStats);

router.get('/users', getUsers);
router.get('/users/:id', getUser);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.delete('/users/:id', deleteUser);

router.get('/feedback', getFeedback);
router.put('/feedback/:id', updateFeedback);

router.get('/notes', getNotes);

module.exports = router;
