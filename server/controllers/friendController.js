const mongoose = require('mongoose');
const Friend = require('../models/Friend');
const User = require('../models/User');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { PAGINATION } = require('../config/constants');

exports.sendFriendRequest = asyncHandler(async (req, res) => {
  const { recipientId } = req.body;

  if (!mongoose.Types.ObjectId.isValid(recipientId)) {
    throw new AppError('Invalid recipient ID', 400);
  }

  if (recipientId === req.user.id) {
    throw new AppError('Cannot send friend request to yourself', 400);
  }

  const recipient = await User.findById(recipientId);
  if (!recipient || !recipient.isActive) {
    throw new AppError('User not found', 404);
  }

  const existing = await Friend.findOne({
    $or: [
      { requester: req.user.id, recipient: recipientId },
      { requester: recipientId, recipient: req.user.id },
    ],
  });

  if (existing) {
    if (existing.status === 'accepted') {
      throw new AppError('Already friends', 400);
    }
    if (existing.status === 'pending') {
      throw new AppError('Friend request already sent', 400);
    }
    if (existing.status === 'blocked') {
      throw new AppError('Cannot send friend request', 400);
    }
  }

  const friendRequest = await Friend.create({
    requester: req.user.id,
    recipient: recipientId,
    status: 'pending',
  });

  await friendRequest.populate('recipient', 'name avatar');

  res.status(201).json({
    success: true,
    data: friendRequest,
  });
});

exports.acceptFriendRequest = asyncHandler(async (req, res) => {
  const { requestId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(requestId)) {
    throw new AppError('Invalid request ID', 400);
  }

  const friendRequest = await Friend.findOne({
    _id: requestId,
    recipient: req.user.id,
    status: 'pending',
  });

  if (!friendRequest) {
    throw new AppError('Friend request not found', 404);
  }

  friendRequest.status = 'accepted';
  await friendRequest.save();

  await friendRequest.populate(['requester', 'recipient'], 'name avatar');

  res.json({
    success: true,
    data: friendRequest,
  });
});

exports.rejectFriendRequest = asyncHandler(async (req, res) => {
  const { requestId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(requestId)) {
    throw new AppError('Invalid request ID', 400);
  }

  const friendRequest = await Friend.findOne({
    _id: requestId,
    recipient: req.user.id,
    status: 'pending',
  });

  if (!friendRequest) {
    throw new AppError('Friend request not found', 404);
  }

  await friendRequest.deleteOne();

  res.json({
    success: true,
    message: 'Friend request rejected',
  });
});

exports.removeFriend = asyncHandler(async (req, res) => {
  const { friendId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(friendId)) {
    throw new AppError('Invalid friend ID', 400);
  }

  const friendship = await Friend.findOne({
    $or: [
      { requester: req.user.id, recipient: friendId },
      { requester: friendId, recipient: req.user.id },
    ],
    status: 'accepted',
  });

  if (!friendship) {
    throw new AppError('Friendship not found', 404);
  }

  await friendship.deleteOne();

  res.json({
    success: true,
    message: 'Friend removed',
  });
});

exports.blockUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }

  if (userId === req.user.id) {
    throw new AppError('Cannot block yourself', 400);
  }

  const user = await User.findById(userId);
  if (!user || !user.isActive) {
    throw new AppError('User not found', 404);
  }

  const existing = await Friend.findOne({
    $or: [
      { requester: req.user.id, recipient: userId },
      { requester: userId, recipient: req.user.id },
    ],
  });

  if (existing) {
    existing.status = 'blocked';
    existing.requester = req.user.id;
    existing.recipient = userId;
    await existing.save();
  } else {
    await Friend.create({
      requester: req.user.id,
      recipient: userId,
      status: 'blocked',
    });
  }

  res.json({
    success: true,
    message: 'User blocked',
  });
});

exports.unblockUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }

  const block = await Friend.findOne({
    requester: req.user.id,
    recipient: userId,
    status: 'blocked',
  });

  if (!block) {
    throw new AppError('Block not found', 404);
  }

  await block.deleteOne();

  res.json({
    success: true,
    message: 'User unblocked',
  });
});

exports.getFriends = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = parseInt(req.query.limit) || 20;

  const friendships = await Friend.find({
    $or: [
      { requester: req.user.id, status: 'accepted' },
      { recipient: req.user.id, status: 'accepted' },
    ],
  })
    .populate('requester', 'name avatar isOnline lastSeen')
    .populate('recipient', 'name avatar isOnline lastSeen')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const friends = friendships.map((f) => {
    const friend = f.requester._id.toString() === req.user.id ? f.recipient : f.requester;
    return {
      _id: friend._id,
      name: friend.name,
      avatar: friend.avatar,
      isOnline: friend.isOnline,
      lastSeen: friend.lastSeen,
      friendshipId: f._id,
      since: f.createdAt,
    };
  });

  const total = await Friend.countDocuments({
    $or: [
      { requester: req.user.id, status: 'accepted' },
      { recipient: req.user.id, status: 'accepted' },
    ],
  });

  res.json({
    success: true,
    data: friends,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

exports.getPendingRequests = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = parseInt(req.query.limit) || 20;

  const requests = await Friend.find({
    recipient: req.user.id,
    status: 'pending',
  })
    .populate('requester', 'name avatar')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Friend.countDocuments({
    recipient: req.user.id,
    status: 'pending',
  });

  res.json({
    success: true,
    data: requests,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

exports.getSentRequests = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = parseInt(req.query.limit) || 20;

  const requests = await Friend.find({
    requester: req.user.id,
    status: 'pending',
  })
    .populate('recipient', 'name avatar')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Friend.countDocuments({
    requester: req.user.id,
    status: 'pending',
  });

  res.json({
    success: true,
    data: requests,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

exports.getBlockedUsers = asyncHandler(async (req, res) => {
  const blocks = await Friend.find({
    requester: req.user.id,
    status: 'blocked',
  }).populate('recipient', 'name avatar');

  const blockedUsers = blocks.map((b) => ({
    _id: b.recipient._id,
    name: b.recipient.name,
    avatar: b.recipient.avatar,
    blockedAt: b.createdAt,
  }));

  res.json({
    success: true,
    data: blockedUsers,
  });
});

exports.checkFriendship = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }

  const friendship = await Friend.findOne({
    $or: [
      { requester: req.user.id, recipient: userId },
      { requester: userId, recipient: req.user.id },
    ],
  });

  if (!friendship) {
    return res.json({
      success: true,
      data: { status: 'none', canSendRequest: true },
    });
  }

  const isRequester = friendship.requester.toString() === req.user.id;

  res.json({
    success: true,
    data: {
      status: friendship.status,
      isRequester,
      requestId: friendship._id,
      canSendRequest: false,
    },
  });
});