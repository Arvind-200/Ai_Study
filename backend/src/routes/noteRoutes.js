const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
  generateSummary
} = require('../controllers/noteController');

router.use(protect); // All note routes require authentication

router.route('/')
  .get(getNotes)
  .post(upload.single('file'), createNote);

router.route('/:id')
  .get(getNote)
  .put(updateNote)
  .delete(deleteNote);

router.post('/:id/summary', generateSummary);

module.exports = router;
