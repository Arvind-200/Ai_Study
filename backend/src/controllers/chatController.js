const Chat = require('../models/Chat');
const { generateContent } = require('../config/gemini');

/**
 * @desc    Get all chats for logged-in user
 * @route   GET /api/chats
 */
const getChats = async (req, res, next) => {
  try {
    const chats = await Chat.find({ userId: req.user._id })
      .select('title updatedAt createdAt')
      .sort({ updatedAt: -1 });
    res.json(chats);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single chat with all messages
 * @route   GET /api/chats/:id
 */
const getChat = async (req, res, next) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, userId: req.user._id });
    if (!chat) {
      res.status(404);
      throw new Error('Chat not found');
    }
    res.json(chat);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new chat
 * @route   POST /api/chats
 */
const createChat = async (req, res, next) => {
  try {
    const chat = await Chat.create({
      userId: req.user._id,
      title: 'New Chat'
    });
    res.status(201).json(chat);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Send a message and get AI response
 * @route   POST /api/chats/:id/message
 */
const sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body;
    const chat = await Chat.findOne({ _id: req.params.id, userId: req.user._id });

    if (!chat) {
      res.status(404);
      throw new Error('Chat not found');
    }

    // Add user message
    chat.messages.push({ role: 'user', content: message });

    // Build conversation context for AI
    const context = chat.messages.slice(-10).map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    const prompt = `You are an AI study assistant helping a student learn. 
    Be concise, accurate, and educational. Use markdown formatting for clarity.
    
    Conversation history:
    ${context.map(m => `${m.role}: ${m.content}`).join('\n')}
    
    Assistant:`;

    // Get AI response
    const aiResponse = await generateContent(prompt);

    // Add AI response
    chat.messages.push({ role: 'assistant', content: aiResponse });

    // Auto-generate title from first exchange if still default
    if (chat.title === 'New Chat' && chat.messages.length <= 4) {
      chat.title = message.length > 50
        ? message.substring(0, 50) + '...'
        : message;
    }

    await chat.save();

    res.json({
      chat,
      aiResponse
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Rename a chat
 * @route   PUT /api/chats/:id
 */
const renameChat = async (req, res, next) => {
  try {
    const { title } = req.body;
    const chat = await Chat.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { title },
      { new: true }
    );

    if (!chat) {
      res.status(404);
      throw new Error('Chat not found');
    }

    res.json(chat);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a chat
 * @route   DELETE /api/chats/:id
 */
const deleteChat = async (req, res, next) => {
  try {
    const chat = await Chat.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!chat) {
      res.status(404);
      throw new Error('Chat not found');
    }
    res.json({ message: 'Chat deleted' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search through chat messages
 * @route   GET /api/chats/search?q=query
 */
const searchChats = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.json([]);
    }

    const chats = await Chat.find({
      userId: req.user._id,
      'messages.content': { $regex: q, $options: 'i' }
    }).select('title messages.$');

    res.json(chats);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getChats,
  getChat,
  createChat,
  sendMessage,
  renameChat,
  deleteChat,
  searchChats
};
