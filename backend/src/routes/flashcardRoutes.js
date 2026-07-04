const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getFlashcards,
  getFlashcard,
  generateFlashcards,
  createFlashcard,
  deleteFlashcard
} = require('../controllers/flashcardController');

router.use(protect);

router.route('/')
  .get(getFlashcards)
  .post(createFlashcard);

router.post('/generate', generateFlashcards);

router.route('/:id')
  .get(getFlashcard)
  .delete(deleteFlashcard);

module.exports = router;
