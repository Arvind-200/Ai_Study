const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getChats,
  getChat,
  createChat,
  sendMessage,
  renameChat,
  deleteChat,
  searchChats
} = require('../controllers/chatController');

router.use(protect);

router.get('/search', searchChats);

router.route('/')
  .get(getChats)
  .post(createChat);

router.route('/:id')
  .get(getChat)
  .put(renameChat)
  .delete(deleteChat);

router.post('/:id/message', sendMessage);

module.exports = router;
