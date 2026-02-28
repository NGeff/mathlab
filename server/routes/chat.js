const express = require('express');
const router = express.Router();
const {
  getConversations,
  getOrCreateConversation,
  getMessages,
  sendMessage,
  sendImageMessage,
  deleteMessage,
  markAsRead,
  deleteConversation,
  getUnreadCount,
} = require('../controllers/chatController');
const { protect } = require('../middleware/auth');
const { uploadChatImage } = require('../middleware/uploadMiddleware');

router.use(protect);

router.get('/conversations', getConversations);
router.get('/conversations/:participantId', getOrCreateConversation);
router.get('/conversations/:conversationId/messages', getMessages);
router.post('/conversations/:conversationId/messages', sendMessage);
router.post('/conversations/:conversationId/messages/image', uploadChatImage, sendImageMessage);
router.delete('/conversations/:conversationId/messages/:messageId', deleteMessage);
router.put('/conversations/:conversationId/read', markAsRead);
router.delete('/conversations/:conversationId', deleteConversation);
router.get('/unread-count', getUnreadCount);

module.exports = router;