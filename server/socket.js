const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const cookieParser = require('cookie');
const sanitizeHtml = require('sanitize-html');
const User = require('./models/User');
const Conversation = require('./models/Conversation');
const Message = require('./models/Message');
const Group = require('./models/Group');
const GroupMessage = require('./models/GroupMessage');

let io;
const onlineUsers = new Map();
const userSockets = new Map();

const sanitizeOptions = {
  allowedTags: [],
  allowedAttributes: {},
  disallowedTagsMode: 'escape'
};

const isValidUrl = (url) => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && 
           (parsed.hostname === 'catbox.moe' || 
            parsed.hostname === 'pomf2.lain.la' ||
            parsed.hostname === 'files.catbox.moe');
  } catch {
    return false;
  }
};

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.NODE_ENV === 'production' 
        ? [process.env.CLIENT_URL, process.env.RENDER_EXTERNAL_URL].filter(Boolean)
        : ['http://localhost:5173', 'http://localhost:5000', 'http://127.0.0.1:5173'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.use(async (socket, next) => {
    try {
      let token = socket.handshake.auth.token;
      
      if (!token && socket.handshake.headers.cookie) {
        const cookies = cookieParser.parse(socket.handshake.headers.cookie);
        token = cookies.token;
      }
      
      if (!token) {
        return next(new Error('Authentication required'));
      }
      
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('name avatar role isActive');
      
      if (!user || !user.isActive) {
        return next(new Error('User not found or inactive'));
      }
      
      socket.userId = user._id.toString();
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const usrId = socket.userId;
    console.log(`User connected: ${socket.user.name} (${usrId})`);

    onlineUsers.set(usrId, {
      userId: usrId,
      socketId: socket.id,
      name: socket.user.name,
      lastSeen: new Date(),
    });
    userSockets.set(usrId, socket.id);

    updateUserStatus(usrId, true);
    socket.broadcast.emit('user:online', { userId: usrId, name: socket.user.name });

    socket.on('conversation:join', async (conversationId) => {
      try {
        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
          return socket.emit('error', { message: 'Invalid conversation ID' });
        }
        
        const conversation = await Conversation.findOne({ _id: conversationId, participants: usrId });
        
        if (!conversation) {
          return socket.emit('error', { message: 'Conversation not found or access denied' });
        }
        
        socket.join(`conversation:${conversationId}`);
        socket.emit('conversation:joined', { conversationId });
      } catch (err) {
        console.error('Join conversation error:', err);
        socket.emit('error', { message: 'Failed to join conversation' });
      }
    });

    socket.on('conversation:leave', (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
    });

    socket.on('group:join', async (groupId) => {
      try {
        if (!mongoose.Types.ObjectId.isValid(groupId)) {
          return socket.emit('error', { message: 'Invalid group ID' });
        }
        
        const group = await Group.findOne({ _id: groupId, 'members.user': usrId });
        
        if (!group) {
          return socket.emit('error', { message: 'Group not found or access denied' });
        }
        
        socket.join(`group:${groupId}`);
        socket.emit('group:joined', { groupId });
      } catch (err) {
        console.error('Join group error:', err);
        socket.emit('error', { message: 'Failed to join group' });
      }
    });

    socket.on('group:leave', (groupId) => {
      socket.leave(`group:${groupId}`);
    });

    socket.on('message:send', async (data) => {
      try {
        const { conversationId, content, type, media, replyTo } = data;
        
        if (type === 'text' && !content?.trim()) return;
        if ((type === 'image' || type === 'audio') && !media) return;

        const conversation = await Conversation.findOne({ _id: conversationId, participants: usrId }).populate('participants', 'preferences');
        if (!conversation) return socket.emit('error', { message: 'Conversation not found' });

        const recipient = conversation.participants.find(p => p._id.toString() !== usrId);

        const messageData = {
          conversation: conversationId,
          sender: usrId,
          type: type || 'text',
        };

        if (type === 'text') {
          const sanitized = sanitizeHtml(content.trim(), sanitizeOptions);
          
          if (sanitized.length > 5000) {
            return socket.emit('error', { message: 'Message too long' });
          }
          
          messageData.content = sanitized;
        } else if (type === 'image' || type === 'audio') {
          if (!media || !media.url || !isValidUrl(media.url)) {
            return socket.emit('error', { message: 'Invalid media URL' });
          }
          
          messageData.media = {
            url: media.url,
            publicId: media.publicId || ''
          };
          messageData.content = type === 'image' ? '📷 Image' : '🎵 Audio';
        }

        if (replyTo) {
          const replyMessage = await Message.findOne({ _id: replyTo, conversation: conversationId });
          if (replyMessage) {
            messageData.replyTo = replyTo;
          }
        }

        const message = await Message.create(messageData);
        await message.populate([
          { path: 'sender', select: 'name avatar' },
          { path: 'replyTo', populate: { path: 'sender', select: 'name avatar' } }
        ]);
        message.markAsRead(usrId);
        await message.save();

        conversation.lastMessage = message._id;
        conversation.lastMessageAt = message.createdAt;
        conversation.incrementUnread(recipient._id);
        await conversation.save();

        io.to(`conversation:${conversationId}`).emit('message:new', message);

        const recipientSocketId = userSockets.get(recipient._id.toString());
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('message:notification', {
            conversationId,
            message,
            sender: { name: socket.user.name, avatar: socket.user.avatar },
          });
        }
      } catch (err) {
        console.error('Send message error:', err);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('group:message:send', async (data) => {
      try {
        const { groupId, content, type, media, replyTo } = data;
        
        if (type === 'text' && !content?.trim()) return;
        if ((type === 'image' || type === 'audio') && !media) return;

        const group = await Group.findOne({ _id: groupId, 'members.user': usrId });
        if (!group) return socket.emit('error', { message: 'Group not found' });

        const messageData = {
          group: groupId,
          sender: usrId,
          type: type || 'text',
        };

        if (type === 'text') {
          const sanitized = sanitizeHtml(content.trim(), sanitizeOptions);
          
          if (sanitized.length > 5000) {
            return socket.emit('error', { message: 'Message too long' });
          }
          
          messageData.content = sanitized;
        } else if (type === 'image' || type === 'audio') {
          if (!media || !media.url || !isValidUrl(media.url)) {
            return socket.emit('error', { message: 'Invalid media URL' });
          }
          
          messageData.media = {
            url: media.url,
            publicId: media.publicId || ''
          };
          messageData.content = type === 'image' ? '📷 Image' : '🎵 Audio';
        }

        if (replyTo) {
          const replyMessage = await GroupMessage.findOne({ _id: replyTo, group: groupId });
          if (replyMessage) {
            messageData.replyTo = replyTo;
          }
        }

        const message = await GroupMessage.create(messageData);
        await message.populate([
          { path: 'sender', select: 'name avatar' },
          { path: 'replyTo', populate: { path: 'sender', select: 'name avatar' } }
        ]);

        message.markAsRead(usrId);
        await message.save();

        group.lastMessage = message._id;
        group.lastMessageAt = message.createdAt;
        await group.save();

        io.to(`group:${groupId}`).emit('group:message:new', message);

        group.members.forEach(member => {
          const memberId = member.user.toString();
          if (memberId !== usrId) {
            const memberSocketId = userSockets.get(memberId);
            if (memberSocketId) {
              io.to(memberSocketId).emit('group:message:notification', {
                groupId,
                message,
                sender: { name: socket.user.name, avatar: socket.user.avatar },
                groupName: group.name,
              });
            }
          }
        });
      } catch (err) {
        console.error('Send group message error:', err);
        socket.emit('error', { message: 'Failed to send group message' });
      }
    });

    socket.on('message:read', async (conversationId) => {
      try {
        const conversation = await Conversation.findOne({ _id: conversationId, participants: usrId });
        if (!conversation) return;

        const readAt = new Date();

        await Message.updateMany(
          { conversation: conversationId, sender: { $ne: usrId }, 'readBy.user': { $ne: usrId } },
          { $push: { readBy: { user: usrId, readAt } } }
        );

        conversation.resetUnread(usrId);
        await conversation.save();

        socket.to(`conversation:${conversationId}`).emit('message:read', { conversationId, userId: usrId, readAt });
      } catch (err) {
        console.error('Mark read error:', err);
      }
    });

    socket.on('group:read', async (groupId) => {
      try {
        const group = await Group.findOne({ _id: groupId, 'members.user': usrId });
        if (!group) return;

        const readAt = new Date();

        await GroupMessage.updateMany(
          { group: groupId, sender: { $ne: usrId }, 'readBy.user': { $ne: usrId } },
          { $push: { readBy: { user: usrId, readAt } } }
        );

        socket.to(`group:${groupId}`).emit('group:read', { groupId, userId: usrId, readAt });
      } catch (err) {
        console.error('Mark group read error:', err);
      }
    });

    socket.on('typing:start', (conversationId) => {
      socket.to(`conversation:${conversationId}`).emit('typing:start', { userId: usrId, name: socket.user.name });
    });

    socket.on('typing:stop', (conversationId) => {
      socket.to(`conversation:${conversationId}`).emit('typing:stop', { userId: usrId });
    });

    socket.on('group:typing:start', (groupId) => {
      socket.to(`group:${groupId}`).emit('group:typing:start', { userId: usrId, name: socket.user.name });
    });

    socket.on('group:typing:stop', (groupId) => {
      socket.to(`group:${groupId}`).emit('group:typing:stop', { userId: usrId });
    });

    socket.on('user:status', (targetUserId) => {
      const isOnline = onlineUsers.has(targetUserId);
      const userData = onlineUsers.get(targetUserId);
      socket.emit('user:status', {
        userId: targetUserId,
        online: isOnline,
        lastSeen: userData?.lastSeen || null,
      });
    });

    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.user.name}`);
      const lastSeen = new Date();
      onlineUsers.delete(usrId);
      userSockets.delete(usrId);
      await updateUserStatus(usrId, false, lastSeen);
      socket.broadcast.emit('user:offline', { userId: usrId, lastSeen });
    });
  });

  return io;
};

const updateUserStatus = async (usrId, isOnline, lastSeen = new Date()) => {
  try {
    await User.findByIdAndUpdate(usrId, { isOnline, lastSeen });
  } catch (err) {
    console.error('Update status error:', err);
  }
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

const isUserOnline = (usrId) => onlineUsers.has(usrId.toString());
const getOnlineUsers = () => Array.from(onlineUsers.keys());

module.exports = { initializeSocket, getIO, isUserOnline, getOnlineUsers };