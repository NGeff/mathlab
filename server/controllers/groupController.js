const mongoose = require('mongoose');
const Group = require('../models/Group');
const GroupMessage = require('../models/GroupMessage');
const User = require('../models/User');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { PAGINATION } = require('../config/constants');
const { uploadImage, deleteFile } = require('../config/upload');

const escapeRegex = (text) => {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

exports.createGroup = asyncHandler(async (req, res) => {
  const { name, description, type, memberIds } = req.body;

  if (!name || !name.trim()) {
    throw new AppError('Group name is required', 400);
  }

  const group = await Group.create({
    name: name.trim(),
    description: description?.trim() || '',
    type: type || 'private',
    creator: req.user.id,
    members: [
      {
        user: req.user.id,
        role: 'admin',
      },
    ],
  });

  if (memberIds && Array.isArray(memberIds) && memberIds.length > 0) {
    const validMemberIds = memberIds.filter(id => mongoose.Types.ObjectId.isValid(id));
    
    if (validMemberIds.length > 50) {
      throw new AppError('Cannot add more than 50 members at once', 400);
    }
    
    for (const memberId of validMemberIds) {
      if (memberId !== req.user.id) {
        const user = await User.findById(memberId);
        if (user && user.isActive) {
          const canAdd = await user.canBeAddedToGroup(req.user.id);
          if (canAdd) {
            group.members.push({
              user: memberId,
              role: 'member',
            });
          }
        }
      }
    }
    await group.save();
  }

  await group.populate('members.user', 'name avatar isOnline lastSeen');

  res.status(201).json({
    success: true,
    data: group,
  });
});

exports.getGroups = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = parseInt(req.query.limit) || 20;
  const type = req.query.type;

  const query = { 'members.user': req.user.id };
  if (type && ['public', 'private'].includes(type)) {
    query.type = type;
  }

  const groups = await Group.find(query)
    .populate('members.user', 'name avatar isOnline lastSeen')
    .populate('lastMessage')
    .sort({ lastMessageAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Group.countDocuments(query);

  res.json({
    success: true,
    data: groups,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

exports.getPublicGroups = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = parseInt(req.query.limit) || 20;
  const search = req.query.search;

  const query = { type: 'public' };
  if (search) {
    const sanitizedSearch = escapeRegex(search.trim().slice(0, 100));
    query.name = { $regex: sanitizedSearch, $options: 'i' };
  }

  const groups = await Group.find(query)
    .populate('creator', 'name avatar')
    .select('name description avatar type creator members createdAt')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const groupsWithMemberCount = groups.map(g => ({
    ...g.toObject(),
    memberCount: g.members.length,
    isMember: g.members.some(m => m.user.toString() === req.user.id),
  }));

  const total = await Group.countDocuments(query);

  res.json({
    success: true,
    data: groupsWithMemberCount,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

exports.getGroupById = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError('Invalid group ID', 400);
  }

  const group = await Group.findOne({
    _id: groupId,
    'members.user': req.user.id,
  }).populate('members.user', 'name avatar isOnline lastSeen');

  if (!group) {
    throw new AppError('Group not found', 404);
  }

  res.json({
    success: true,
    data: group,
  });
});

exports.updateGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { name, description, type } = req.body;

  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError('Invalid group ID', 400);
  }

  const group = await Group.findOne({
    _id: groupId,
    'members.user': req.user.id,
  });

  if (!group) {
    throw new AppError('Group not found', 404);
  }

  if (!group.isAdmin(req.user.id)) {
    throw new AppError('Only admins can update group', 403);
  }

  if (name) group.name = name.trim();
  if (description !== undefined) group.description = description.trim();
  if (type && ['public', 'private'].includes(type)) group.type = type;

  await group.save();
  await group.populate('members.user', 'name avatar isOnline lastSeen');

  res.json({
    success: true,
    data: group,
  });
});

exports.updateGroupAvatar = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  if (!req.file) {
    throw new AppError('Image file is required', 400);
  }

  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError('Invalid group ID', 400);
  }

  const group = await Group.findOne({
    _id: groupId,
    'members.user': req.user.id,
  });

  if (!group) {
    throw new AppError('Group not found', 404);
  }

  if (!group.isAdmin(req.user.id)) {
    throw new AppError('Only admins can update group avatar', 403);
  }

  if (group.avatar?.publicId) {
    await deleteFile(group.avatar.publicId);
  }

  const imageData = await uploadImage(req.file);

  group.avatar = imageData;
  await group.save();

  res.json({
    success: true,
    data: { avatar: group.avatar },
  });
});

exports.deleteGroupAvatar = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError('Invalid group ID', 400);
  }

  const group = await Group.findOne({
    _id: groupId,
    'members.user': req.user.id,
  });

  if (!group) {
    throw new AppError('Group not found', 404);
  }

  if (!group.isAdmin(req.user.id)) {
    throw new AppError('Only admins can delete group avatar', 403);
  }

  if (group.avatar?.publicId) {
    await deleteFile(group.avatar.publicId);
  }

  group.avatar = { url: '', publicId: '' };
  await group.save();

  res.json({
    success: true,
    message: 'Group avatar deleted',
  });
});

exports.addMembers = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { memberIds } = req.body;

  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError('Invalid group ID', 400);
  }

  if (!memberIds || !Array.isArray(memberIds) || memberIds.length === 0) {
    throw new AppError('Member IDs are required', 400);
  }
  
  if (memberIds.length > 50) {
    throw new AppError('Cannot add more than 50 members at once', 400);
  }
  
  const invalidIds = memberIds.filter(id => !mongoose.Types.ObjectId.isValid(id));
  if (invalidIds.length > 0) {
    throw new AppError('Invalid member IDs provided', 400);
  }

  const group = await Group.findOne({
    _id: groupId,
    'members.user': req.user.id,
  });

  if (!group) {
    throw new AppError('Group not found', 404);
  }

  if (!group.isAdmin(req.user.id)) {
    throw new AppError('Only admins can add members', 403);
  }
  
  if (group.members.length + memberIds.length > 500) {
    throw new AppError('Group member limit reached', 400);
  }

  const addedMembers = [];

  for (const memberId of memberIds) {
    if (group.isMember(memberId)) continue;

    const user = await User.findById(memberId);
    if (!user || !user.isActive) continue;

    const canAdd = await user.canBeAddedToGroup(req.user.id);
    if (!canAdd) continue;

    group.members.push({
      user: memberId,
      role: 'member',
    });

    addedMembers.push(memberId);
  }

  await group.save();
  await group.populate('members.user', 'name avatar isOnline lastSeen');

  res.json({
    success: true,
    data: group,
    message: `${addedMembers.length} member(s) added`,
  });
});

exports.removeMember = asyncHandler(async (req, res) => {
  const { groupId, memberId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError('Invalid group ID', 400);
  }

  if (!mongoose.Types.ObjectId.isValid(memberId)) {
    throw new AppError('Invalid member ID', 400);
  }

  const group = await Group.findOne({
    _id: groupId,
    'members.user': req.user.id,
  });

  if (!group) {
    throw new AppError('Group not found', 404);
  }

  if (!group.isAdmin(req.user.id)) {
    throw new AppError('Only admins can remove members', 403);
  }

  if (memberId === req.user.id) {
    throw new AppError('Cannot remove yourself. Use leave group instead', 400);
  }

  if (memberId === group.creator.toString()) {
    throw new AppError('Cannot remove group creator', 400);
  }

  group.members = group.members.filter(m => m.user.toString() !== memberId);

  await group.save();
  await group.populate('members.user', 'name avatar isOnline lastSeen');

  res.json({
    success: true,
    data: group,
    message: 'Member removed',
  });
});

exports.updateMemberRole = asyncHandler(async (req, res) => {
  const { groupId, memberId } = req.params;
  const { role } = req.body;

  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError('Invalid group ID', 400);
  }

  if (!mongoose.Types.ObjectId.isValid(memberId)) {
    throw new AppError('Invalid member ID', 400);
  }

  if (!['admin', 'member'].includes(role)) {
    throw new AppError('Invalid role', 400);
  }

  const group = await Group.findOne({
    _id: groupId,
    'members.user': req.user.id,
  });

  if (!group) {
    throw new AppError('Group not found', 404);
  }

  if (!group.isAdmin(req.user.id)) {
    throw new AppError('Only admins can update member roles', 403);
  }

  if (memberId === group.creator.toString()) {
    throw new AppError('Cannot change creator role', 400);
  }

  const member = group.members.find(m => m.user.toString() === memberId);
  if (!member) {
    throw new AppError('Member not found', 404);
  }

  member.role = role;

  await group.save();
  await group.populate('members.user', 'name avatar isOnline lastSeen');

  res.json({
    success: true,
    data: group,
    message: 'Member role updated',
  });
});

exports.leaveGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError('Invalid group ID', 400);
  }

  const group = await Group.findOne({
    _id: groupId,
    'members.user': req.user.id,
  });

  if (!group) {
    throw new AppError('Group not found', 404);
  }

  if (group.creator.toString() === req.user.id) {
    throw new AppError('Group creator cannot leave. Delete the group instead', 400);
  }

  group.members = group.members.filter(m => m.user.toString() !== req.user.id);

  await group.save();

  res.json({
    success: true,
    message: 'Left group successfully',
  });
});

exports.joinGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError('Invalid group ID', 400);
  }

  const group = await Group.findById(groupId);

  if (!group) {
    throw new AppError('Group not found', 404);
  }

  if (group.type !== 'public') {
    throw new AppError('Cannot join private group', 403);
  }

  if (group.isMember(req.user.id)) {
    throw new AppError('Already a member', 400);
  }

  const user = await User.findById(req.user.id);
  const canJoin = await user.canBeAddedToGroup(null);
  
  if (!canJoin) {
    throw new AppError('You cannot join groups based on your privacy settings', 403);
  }

  if (group.members.length >= 500) {
    throw new AppError('Group is full', 400);
  }

  group.members.push({
    user: req.user.id,
    role: 'member',
  });

  await group.save();
  await group.populate('members.user', 'name avatar isOnline lastSeen');

  res.json({
    success: true,
    data: group,
    message: 'Joined group successfully',
  });
});

exports.deleteGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError('Invalid group ID', 400);
  }

  const group = await Group.findOne({
    _id: groupId,
    creator: req.user.id,
  });

  if (!group) {
    throw new AppError('Group not found or you are not the creator', 404);
  }

  if (group.avatar?.publicId) {
    await deleteFile(group.avatar.publicId);
  }

  await GroupMessage.deleteMany({ group: groupId });
  await group.deleteOne();

  res.json({
    success: true,
    message: 'Group deleted successfully',
  });
});

exports.getGroupMessages = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = parseInt(req.query.limit) || 50;

  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError('Invalid group ID', 400);
  }

  const group = await Group.findOne({
    _id: groupId,
    'members.user': req.user.id,
  });

  if (!group) {
    throw new AppError('Group not found', 404);
  }

  const messages = await GroupMessage.find({ group: groupId, deletedAt: null })
    .populate('sender', 'name avatar')
    .populate({
      path: 'replyTo',
      populate: { path: 'sender', select: 'name avatar' },
    })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await GroupMessage.countDocuments({ group: groupId, deletedAt: null });

  res.json({
    success: true,
    data: messages.reverse(),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

exports.sendGroupMessage = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { content, type, media, replyTo } = req.body;

  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError('Invalid group ID', 400);
  }

  if (type === 'text' && (!content || !content.trim())) {
    throw new AppError('Message content is required', 400);
  }

  if ((type === 'image' || type === 'audio') && !media) {
    throw new AppError('Media is required for this message type', 400);
  }

  const group = await Group.findOne({
    _id: groupId,
    'members.user': req.user.id,
  });

  if (!group) {
    throw new AppError('Group not found', 404);
  }

  const messageData = {
    group: groupId,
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

  if (replyTo && mongoose.Types.ObjectId.isValid(replyTo)) {
    const replyMessage = await GroupMessage.findOne({ _id: replyTo, group: groupId });
    if (replyMessage) {
      messageData.replyTo = replyTo;
    }
  }

  const message = await GroupMessage.create(messageData);
  await message.populate([
    { path: 'sender', select: 'name avatar' },
    { path: 'replyTo', populate: { path: 'sender', select: 'name avatar' } },
  ]);

  message.markAsRead(req.user.id);
  await message.save();

  group.lastMessage = message._id;
  group.lastMessageAt = message.createdAt;
  await group.save();

  res.status(201).json({
    success: true,
    data: message,
  });
});

exports.deleteGroupMessage = asyncHandler(async (req, res) => {
  const { groupId, messageId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError('Invalid group ID', 400);
  }

  if (!mongoose.Types.ObjectId.isValid(messageId)) {
    throw new AppError('Invalid message ID', 400);
  }

  const group = await Group.findOne({
    _id: groupId,
    'members.user': req.user.id,
  });

  if (!group) {
    throw new AppError('Group not found', 404);
  }

  const message = await GroupMessage.findOne({
    _id: messageId,
    group: groupId,
    deletedAt: null,
  });

  if (!message) {
    throw new AppError('Message not found', 404);
  }

  const isAdmin = group.isAdmin(req.user.id);
  const isOwner = message.sender.toString() === req.user.id;

  if (!isAdmin && !isOwner) {
    throw new AppError('Not authorized to delete this message', 403);
  }

  message.deletedAt = new Date();
  message.content = 'Message deleted';
  await message.save();

  res.json({
    success: true,
    message: 'Message deleted',
  });
});

exports.markGroupAsRead = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError('Invalid group ID', 400);
  }

  const group = await Group.findOne({
    _id: groupId,
    'members.user': req.user.id,
  });

  if (!group) {
    throw new AppError('Group not found', 404);
  }

  await GroupMessage.updateMany(
    {
      group: groupId,
      sender: { $ne: req.user.id },
      'readBy.user': { $ne: req.user.id },
    },
    { $push: { readBy: { user: req.user.id, readAt: new Date() } } }
  );

  res.json({
    success: true,
    message: 'Messages marked as read',
  });
});