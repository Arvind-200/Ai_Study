const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  submitFeedback,
  getMyFeedback
} = require('../controllers/feedbackController');

router.use(protect);

router.route('/')
  .post(submitFeedback)
  .get(getMyFeedback);

module.exports = router;
