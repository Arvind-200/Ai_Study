import api from './api';

/**
 * AI Service - Frontend interface for Gemini AI features
 * All AI processing is handled server-side through the API
 */
const aiService = {
  /**
   * Send a chat message to AI and get response
   * @param {string} chatId - The chat session ID
   * @param {string} message - The user's message
   */
  chat: async (chatId, message) => {
    const { data } = await api.post(`/chats/${chatId}/message`, { message });
    return data;
  },

  /**
   * Generate a summary for a note using AI
   * @param {string} noteId - The note ID
   */
  generateSummary: async (noteId) => {
    const { data } = await api.post(`/notes/${noteId}/summary`);
    return data;
  },

  /**
   * Generate quiz questions on a topic
   * @param {string} topic - The quiz topic
   * @param {number} numQuestions - Number of questions
   */
  generateQuiz: async (topic, numQuestions = 5) => {
    const { data } = await api.post('/quizzes/generate', { topic, numQuestions });
    return data;
  },

  /**
   * Generate flashcards for a topic
   * @param {string} topic - The flashcard topic
   * @param {number} numCards - Number of flashcards
   */
  generateFlashcards: async (topic, numCards = 10) => {
    const { data } = await api.post('/flashcards/generate', { topic, numCards });
    return data;
  },

  /**
   * Generate a personalized study plan
   * @param {string} subject - Study subject
   * @param {number} duration - Duration in days
   * @param {string} topics - Topics to cover
   */
  generateStudyPlan: async (subject, duration, topics = '') => {
    const { data } = await api.post('/study-plans/generate', { subject, duration, topics });
    return data;
  }
};

export default aiService;
