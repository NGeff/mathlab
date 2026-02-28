const User = require('../models/User');
const Lesson = require('../models/Lesson');
const Subject = require('../models/Subject');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const FlaggedContent = require('../models/FlaggedContent');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { USER_ROLES, VERIFICATION_STATUS, PAGINATION, MODERATION_STATUS, LESSON_VERIFICATION_STATUS } = require('../config/constants');
const { sendLessonVerificationEmail } = require('../config/mailer');

exports.getStats = asyncHandler(async (req, res) => {
  const [users, lessons, subjects, pendingTeachers, totalMessages, flaggedContent, pendingLessons] = await Promise.all([
    User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]),
    Lesson.countDocuments(),
    Subject.countDocuments(),
    User.countDocuments({
      role: USER_ROLES.TEACHER,
      'verification.status': VERIFICATION_STATUS.PENDING,
    }),
    Message.countDocuments(),
    FlaggedContent.countDocuments({ status: MODERATION_STATUS.PENDING }),
    Lesson.countDocuments({ 'verification.status': LESSON_VERIFICATION_STATUS.PENDING }),
  ]);

  const userStats = {
    student: 0,
    teacher: 0,
    admin: 0,
  };

  users.forEach(({ _id, count }) => {
    if (_id) {
      userStats[_id] = count;
    }
  });

  const totalUsers = Object.values(userStats).reduce((a, b) => a + b, 0);

  res.json({
    success: true,
    data: {
      users: userStats,
      totalUsers,
      lessons,
      subjects,
      pendingTeachers,
      totalMessages,
      flaggedContent,
      pendingLessons,
    },
  });
});

exports.getPendingTeachers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = parseInt(req.query.limit) || PAGINATION.DEFAULT_LIMIT;

  const teachers = await User.find({
    role: USER_ROLES.TEACHER,
    'verification.status': VERIFICATION_STATUS.PENDING,
  })
    .select('name email avatar bio phone location specializations verification createdAt')
    .sort({ 'verification.submittedAt': 1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await User.countDocuments({
    role: USER_ROLES.TEACHER,
    'verification.status': VERIFICATION_STATUS.PENDING,
  });

  res.json({
    success: true,
    data: teachers,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

exports.verifyTeacher = asyncHandler(async (req, res) => {
  const { status, rejectionReason } = req.body;

  if (!Object.values(VERIFICATION_STATUS).includes(status)) {
    throw new AppError('Invalid verification status', 400);
  }

  if (status === VERIFICATION_STATUS.PENDING) {
    throw new AppError('Cannot set status to pending', 400);
  }

  const teacher = await User.findOne({
    _id: req.params.id,
    role: USER_ROLES.TEACHER,
  });

  if (!teacher) {
    throw new AppError('Teacher not found', 404);
  }

  teacher.verification.status = status;
  teacher.verification.reviewedAt = new Date();
  teacher.verification.reviewedBy = req.user.id;

  if (status === VERIFICATION_STATUS.REJECTED && rejectionReason) {
    teacher.verification.rejectionReason = rejectionReason;
  }

  await teacher.save();

  res.json({
    success: true,
    message: `Teacher ${status === VERIFICATION_STATUS.APPROVED ? 'approved' : 'rejected'} successfully`,
    data: teacher,
  });
});

exports.getPendingLessons = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = parseInt(req.query.limit) || PAGINATION.DEFAULT_LIMIT;

  const lessons = await Lesson.find({
    'verification.status': LESSON_VERIFICATION_STATUS.PENDING,
  })
    .populate('teacher', 'name email avatar')
    .populate('subject', 'name slug color')
    .sort({ 'verification.submittedAt': 1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Lesson.countDocuments({
    'verification.status': LESSON_VERIFICATION_STATUS.PENDING,
  });

  res.json({
    success: true,
    data: lessons,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

exports.verifyLesson = asyncHandler(async (req, res) => {
  const { status, rejectionReason, notes } = req.body;

  if (!Object.values(LESSON_VERIFICATION_STATUS).includes(status)) {
    throw new AppError('Invalid verification status', 400);
  }

  if (status === LESSON_VERIFICATION_STATUS.PENDING || status === LESSON_VERIFICATION_STATUS.NOT_SUBMITTED) {
    throw new AppError('Invalid status for verification', 400);
  }

  const lesson = await Lesson.findById(req.params.id).populate('teacher', 'name email');

  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }

  if (lesson.verification.status !== LESSON_VERIFICATION_STATUS.PENDING) {
    throw new AppError('Lesson is not pending verification', 400);
  }

  lesson.verification.status = status;
  lesson.verification.reviewedAt = new Date();
  lesson.verification.reviewedBy = req.user.id;
  lesson.verification.rejectionReason = rejectionReason || '';
  lesson.verification.notes = notes || '';

  await lesson.save();

  try {
    await sendLessonVerificationEmail(
      lesson.teacher.email,
      lesson.teacher.name,
      lesson.title,
      status,
      rejectionReason || ''
    );
  } catch (emailError) {
    console.error('Failed to send verification email:', emailError);
  }

  res.json({
    success: true,
    message: `Lesson ${status === LESSON_VERIFICATION_STATUS.APPROVED ? 'approved' : 'rejected'} successfully`,
    data: lesson,
  });
});

exports.getUsers = asyncHandler(async (req, res) => {
  const { role, search, status } = req.query;
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = parseInt(req.query.limit) || PAGINATION.DEFAULT_LIMIT;

  const query = {};
  if (role) query.role = role;
  if (search) {
    const sanitizedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').trim().slice(0, 100);
    query.$text = { $search: sanitizedSearch };
  }
  if (status === 'active') query.isActive = true;
  if (status === 'inactive') query.isActive = false;

  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await User.countDocuments(query);

  res.json({
    success: true,
    data: users,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

exports.getUserDetails = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('-password')
    .populate('enrolledLessons', 'title slug')
    .populate('followingTeachers', 'name avatar');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  let additionalData = {};
  
  if (user.role === USER_ROLES.TEACHER) {
    const lessons = await Lesson.find({ teacher: user._id }).select('title slug status views');
    additionalData.lessons = lessons;
  }

  res.json({
    success: true,
    data: { user, ...additionalData },
  });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const allowedFields = ['name', 'email', 'bio', 'location', 'phone', 'specializations', 'isActive'];
  
  const user = await User.findById(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.role === USER_ROLES.ADMIN && req.user.id !== user._id.toString()) {
    throw new AppError('Cannot modify other admin accounts', 403);
  }

  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  if (updates.email && updates.email !== user.email) {
    const normalizedEmail = updates.email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      throw new AppError('Email already in use', 400);
    }
    updates.email = normalizedEmail;
  }

  Object.assign(user, updates);
  await user.save();

  res.json({
    success: true,
    message: 'User updated successfully',
    data: user,
  });
});

exports.toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.role === USER_ROLES.ADMIN) {
    throw new AppError('Cannot modify admin status', 403);
  }

  user.isActive = !user.isActive;
  await user.save();

  res.json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'}`,
    data: user,
  });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.role === USER_ROLES.ADMIN) {
    throw new AppError('Cannot delete admin accounts', 403);
  }

  const uploadService = require('../config/upload');

  if (user.role === USER_ROLES.TEACHER) {
    const lessons = await Lesson.find({ teacher: user._id });
    
    for (const lesson of lessons) {
      if (lesson.thumbnail?.publicId) {
        await uploadService.deleteFile(lesson.thumbnail.publicId);
      }
      
      for (const resource of lesson.resources || []) {
        if (resource.publicId) {
          await uploadService.deleteFile(resource.publicId);
        }
      }
      
      for (const example of lesson.examples || []) {
        if (example.mediaPublicId) {
          await uploadService.deleteFile(example.mediaPublicId);
        }
      }
    }
    
    await Lesson.deleteMany({ teacher: user._id });
  }

  if (user.avatar?.publicId) {
    await uploadService.deleteFile(user.avatar.publicId);
  }

  await Conversation.deleteMany({ participants: user._id });
  await Message.deleteMany({ sender: user._id });
  await FlaggedContent.deleteMany({ user: user._id });

  await user.deleteOne();

  res.json({ success: true, message: 'User deleted successfully' });
});

exports.updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  if (!Object.values(USER_ROLES).includes(role)) {
    throw new AppError('Invalid role', 400);
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.role === USER_ROLES.ADMIN && role !== USER_ROLES.ADMIN) {
    throw new AppError('Cannot demote admin accounts', 403);
  }

  if (role === USER_ROLES.ADMIN && req.user.role !== USER_ROLES.ADMIN) {
    throw new AppError('Only admins can promote to admin', 403);
  }

  user.role = role;
  
  if (role === USER_ROLES.TEACHER && !user.verification) {
    user.verification = {
      status: VERIFICATION_STATUS.PENDING,
      submittedAt: new Date(),
    };
  }

  await user.save();

  res.json({
    success: true,
    message: 'User role updated',
    data: user,
  });
});

exports.getFlaggedContent = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = parseInt(req.query.limit) || PAGINATION.DEFAULT_LIMIT;

  const query = {};
  if (status) query.status = status;

  const flagged = await FlaggedContent.find(query)
    .populate('user', 'name email avatar')
    .populate('relatedLesson', 'title slug')
    .populate('relatedConversation')
    .populate('reviewedBy', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await FlaggedContent.countDocuments(query);

  res.json({
    success: true,
    data: flagged,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

exports.reviewFlaggedContent = asyncHandler(async (req, res) => {
  const { status, reviewNotes, actionTaken } = req.body;

  if (!Object.values(MODERATION_STATUS).includes(status)) {
    throw new AppError('Invalid status', 400);
  }

  const flagged = await FlaggedContent.findById(req.params.id).populate('user');

  if (!flagged) {
    throw new AppError('Flagged content not found', 404);
  }

  flagged.status = status;
  flagged.reviewedBy = req.user.id;
  flagged.reviewedAt = new Date();
  flagged.reviewNotes = reviewNotes || '';
  flagged.actionTaken = actionTaken || 'none';

  if (actionTaken === 'user_suspended') {
    const user = await User.findById(flagged.user._id);
    if (user) {
      user.isActive = false;
      await user.save();
    }
  }

  await flagged.save();

  res.json({
    success: true,
    message: 'Content reviewed successfully',
    data: flagged,
  });
});