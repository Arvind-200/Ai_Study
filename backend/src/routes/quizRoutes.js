const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getQuizzes,
  getQuiz,
  generateQuiz,
  submitQuiz,
  deleteQuiz
} = require('../controllers/quizController');

router.use(protect);

router.route('/')
  .get(getQuizzes);

router.post('/generate', generateQuiz);

router.route('/:id')
  .get(getQuiz)
  .delete(deleteQuiz);

router.post('/:id/submit', submitQuiz);

module.exports = router;
