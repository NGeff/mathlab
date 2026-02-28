const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const Friend = require('../models/Friend');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { PAGINATION } = require('../config/constants');
const { uploadImage } = require('../config/upload');
const { postModerationCheck } = require('../middleware/uploadMiddleware');

exports.getConversations = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = parseInt(req.query.limit) || 20;
  
  const conversations = await Conversation.find({ participants: req.user.id })
    .populate('participants', 'name avatar role preferences isOnline lastSeen')
    .populate({
      path: 'lastMessage',
      populate: { path: 'readBy.user', select: 'name' }
    })
    .sort({ lastMessageAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const conversationsWithDetails = conversations.map((conv) => {
    const otherParticipant = conv.participants.find(
      p => p && p._id && p._id.toString() !== req.user.id
    );
    
    if (!otherParticipant) {
      return {
        _id: conv._id,
        participant: {
          _id: null,
          name: 'Deleted User',
          avatar: { url: '', publicId: '' },
          role: 'student',
          isOnline: false,
          lastSeen: null,
        },
        lastMessage: conv.lastMessage,
        lastMessageAt: conv.lastMessageAt,
        unreadCount: conv.getUnreadCount(req.user.id),
        createdAt: conv.createdAt,
        isDeletedUser: true,
      };
    }
    
    return {
      _id: conv._id,
      participant: {
        _id: otherParticipant._id,
        name: otherParticipant.name,
        avatar: otherParticipant.avatar,
        role: otherParticipant.role,
        isOnline: otherParticipant.isOnline || false,
        lastSeen: otherParticipant.lastSeen,
      },
      lastMessage: conv.lastMessage,
      lastMessageAt: conv.lastMessageAt,
      unreadCount: conv.getUnreadCount(req.user.id),
      createdAt: conv.createdAt,
      isDeletedUser: false,
    };
  });

  const total = await Conversation.countDocuments({ participants: req.user.id });
  
  res.json({ 
    success: true, 
    data: conversationsWithDetails, 
    pagination: { page, limit, total, pages: Math.ceil(total / limit) } 
  });
});

exports.getOrCreateConversation = asyncHandler(async (req, res) => {
  const { participantId } = req.params;
  
  if (participantId === req.user.id) {
    throw new AppError('Cannot start conversation with yourself', 400);
  }
  
  const participant = await User.findById(participantId);
  if (!participant || !participant.isActive) {
    throw new AppError('User not found', 404);
  }
  
  const blockCheck = await Friend.findOne({
    $or: [
      { requester: participantId, recipient: req.user.id, status: 'blocked' },
      { requester: req.user.id, recipient: participantId, status: 'blocked' }
    ]
  });
  
  if (blockCheck) {
    throw new AppError('Cannot start conversation', 403);
  }
  
  if (!participant.canReceiveMessagesFrom(req.user.id)) {
    throw new AppError('This user is not accepting messages', 403);
  }

  let conversation = await Conversation.findOne({ 
    participants: { $all: [req.user.id, participantId] } 
  })
    .populate('participants', 'name avatar role preferences isOnline lastSeen')
    .populate('lastMessage');

  if (!conversation) {
    conversation = await Conversation.create({ 
      participants: [req.user.id, participantId], 
      unreadCount: new Map() 
    });
    conversation = await conversation.populate('participants', 'name avatar role preferences isOnline lastSeen');
  }

  const otherParticipant = conversation.participants.find(
    p => p && p._id && p._id.toString() !== req.user.id
  );

  res.json({
    success: true,
    data: {
      _id: conversation._id,
      participant: otherParticipant ? {
        _id: otherParticipant._id,
        name: otherParticipant.name,
        avatar: otherParticipant.avatar,
        role: otherParticipant.role,
        isOnline: otherParticipant.isOnline || false,
        lastSeen: otherParticipant.lastSeen,
      } : {
        _id: null,
        name: 'Deleted User',
        avatar: { url: '', publicId: '' },
        role: 'student',
        isOnline: false,
        lastSeen: null,
      },
      lastMessage: conversation.lastMessage,
      lastMessageAt: conversation.lastMessageAt,
      unreadCount: conversation.getUnreadCount(req.user.id),
      createdAt: conversation.createdAt,
    },
  });
});

exports.getMessages = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = parseInt(req.query.limit) || 50;
  
  const conversation = await Conversation.findOne({ 
    _id: conversationId, 
    participants: req.user.id 
  });
  
  if (!conversation) {
    throw new AppError('Conversation not found', 404);
  }

  const messages = await Message.find({ 
    conversation: conversationId, 
    deletedAt: null 
  })
    .populate('sender', 'name avatar')
    .populate('readBy.user', 'name')
    .populate({
      path: 'replyTo',
      populate: { path: 'sender', select: 'name avatar' }
    })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const messagesWithSender = messages.map(msg => {
    const msgObj = msg.toObject();
    if (!msgObj.sender) {
      msgObj.sender = { 
        _id: null, 
        name: 'Deleted User', 
        avatar: { url: '', publicId: '' } 
      };
    }
    return msgObj;
  });

  const total = await Message.countDocuments({ 
    conversation: conversationId, 
    deletedAt: null 
  });
  
  res.json({ 
    success: true, 
    data: messagesWithSender.reverse(), 
    pagination: { page, limit, total, pages: Math.ceil(total / limit) } 
  });
});

exports.sendMessage = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  const { content, type, media, replyTo } = req.body;
  
  if (type === 'text' && (!content || !content.trim())) {
    throw new AppError('Message content is required', 400);
  }
  
  if ((type === 'image' || type === 'audio') && !media) {
    throw new AppError('Media is required for this message type', 400);
  }

  const conversation = await Conversation.findOne({ 
    _id: conversationId, 
    participants: req.user.id 
  }).populate('participants', 'preferences');
  
  if (!conversation) {
    throw new AppError('Conversation not found', 404);
  }

  const recipient = conversation.participants.find(
    p => p && p._id && p._id.toString() !== req.user.id
  );
  
  if (!recipient) {
    throw new AppError('Recipient not found. The user may have been deleted.', 404);
  }
  
  if (!recipient.canReceiveMessagesFrom(req.user.id)) {
    throw new AppError('Recipient is not accepting messages', 403);
  }

  const messageData = {
    conversation: conversationId,
    sender: req.user.id,
    type: type || 'text',
  };

  if (type === 'text') {
    const sanitizedContent = content.trim().slice(0, 5000);
    messageData.content = sanitizedContent;
  } else if (type === 'image' || type === 'audio') {
    messageData.media = media;
    messageData.content = type === 'image' ? '📷 Image' : '🎵 Audio';
  }

  if (replyTo) {
    const replyMessage = await Message.findOne({ 
      _id: replyTo, 
      conversation: conversationId 
    });
    if (replyMessage) {
      messageData.replyTo = replyTo;
    }
  }

  const message = await Message.create(messageData);
  await message.populate([
    { path: 'sender', select: 'name avatar' },
    { path: 'replyTo', populate: { path: 'sender', select: 'name avatar' } }
  ]);
  
  message.markAsRead(req.user.id);
  await message.save();

  conversation.lastMessage = message._id;
  conversation.lastMessageAt = message.createdAt;
  conversation.incrementUnread(recipient._id);
  await conversation.save();

  res.status(201).json({ success: true, data: message });
});

exports.sendImageMessage = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;

  if (!req.file) {
    throw new AppError('Image file is required', 400);
  }

  const conversation = await Conversation.findOne({ 
    _id: conversationId, 
    participants: req.user.id 
  }).populate('participants', 'preferences');
  
  if (!conversation) {
    throw new AppError('Conversation not found', 404);
  }

  const recipient = conversation.participants.find(
    p => p && p._id && p._id.toString() !== req.user.id
  );
  
  if (!recipient) {
    throw new AppError('Recipient not found. The user may have been deleted.', 404);
  }
  
  if (!recipient.canReceiveMessagesFrom(req.user.id)) {
    throw new AppError('Recipient is not accepting messages', 403);
  }

  const imageData = await uploadImage(req.file);

  if (req.nsfwScores && Object.keys(req.nsfwScores).length > 0) {
    await postModerationCheck(
      req.user.id,
      'chat_image',
      imageData.url,
      imageData.publicId,
      req.nsfwScores,
      null,
      conversationId
    );
  }

  const message = await Message.create({
    conversation: conversationId,
    sender: req.user.id,
    type: 'image',
    content: '📷 Image',
    media: imageData,
  });

  await message.populate('sender', 'name avatar');
  message.markAsRead(req.user.id);
  await message.save();

  conversation.lastMessage = message._id;
  conversation.lastMessageAt = message.createdAt;
  conversation.incrementUnread(recipient._id);
  await conversation.save();

  res.status(201).json({ success: true, data: message });
});

exports.deleteMessage = asyncHandler(async (req, res) => {
  const { conversationId, messageId } = req.params;

  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: req.user.id,
  });

  if (!conversation) {
    throw new AppError('Conversation not found', 404);
  }

  const message = await Message.findOne({
    _id: messageId,
    conversation: conversationId,
    sender: req.user.id,
    deletedAt: null,
  });

  if (!message) {
    throw new AppError('Message not found or not authorized', 404);
  }

  message.deletedAt = new Date();
  message.content = 'Message deleted';
  await message.save();

  res.json({
    success: true,
    message: 'Message deleted',
  });
});

exports.markAsRead = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  
  const conversation = await Conversation.findOne({ 
    _id: conversationId, 
    participants: req.user.id 
  });
  
  if (!conversation) {
    throw new AppError('Conversation not found', 404);
  }

  await Message.updateMany(
    { 
      conversation: conversationId, 
      sender: { $ne: req.user.id }, 
      'readBy.user': { $ne: req.user.id } 
    },
    { $push: { readBy: { user: req.user.id, readAt: new Date() } } }
  );

  conversation.resetUnread(req.user.id);
  await conversation.save();
  
  res.json({ success: true, message: 'Messages marked as read' });
});

exports.deleteConversation = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  
  const conversation = await Conversation.findOne({ 
    _id: conversationId, 
    participants: req.user.id 
  });
  
  if (!conversation) {
    throw new AppError('Conversation not found', 404);
  }

  await Message.deleteMany({ conversation: conversationId });
  await conversation.deleteOne();
  
  res.json({ success: true, message: 'Conversation deleted' });
});

exports.getUnreadCount = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user.id });
  const totalUnread = conversations.reduce(
    (sum, conv) => sum + conv.getUnreadCount(req.user.id), 
    0
  );
  
  res.json({ success: true, data: { unreadCount: totalUnread } });
});