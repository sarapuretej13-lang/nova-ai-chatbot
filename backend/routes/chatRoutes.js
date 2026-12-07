const express = require('express');
const { body } = require('express-validator');
const {
  createConversation,
  getConversations,
  deleteConversation,
  getMessages,
  sendMessage,
  rateMessage,
} = require('../controllers/chatController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const upload = require('../middleware/upload');

const router = express.Router();

// All routes require authentication
router.use(protect);

// Conversations
router.post(
  '/conversations',
  [body('title').optional().trim().isLength({ max: 100 })],
  validate,
  createConversation
);
router.get('/conversations', getConversations);
router.delete('/conversations/:id', deleteConversation);

// Messages within a conversation
router.get('/conversations/:id/messages', getMessages);
router.post(
  '/conversations/:id/messages',
  upload.array('files', 5),   // up to 5 files per message
  sendMessage
);

// Rate an AI message
router.patch(
  '/messages/:id/rate',
  [body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1–5')],
  validate,
  rateMessage
);

module.exports = router;
