const mongoose = require('mongoose');
const User = require('../models/User');
const Lesson = require('../models/Lesson');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { USER_ROLES, VERIFICATION_STATUS, LESSON_STATUS, PAGINATION } = require('../config/constants');

const escapeRegex = (text) => {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

exports.getTeachers = asyncHandler(async (req, res) => {
  const { search, specialization } = req.query;
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = parseInt(req.query.limit) || PAGINATION.DEFAULT_LIMIT;
  
  const query = { 
    role: USER_ROLES.TEACHER, 
    'verification.status': VERIFICATION_STATUS.APPROVED, 
    isActive: true 
  };
  
  if (search) {
    const sanitizedSearch = escapeRegex(search.trim().slice(0, 100));
    query.$text = { $search: sanitizedSearch };
  }
  
  if (specialization) {
    query.specializations = specialization;
  }
  
  const teachers = await User.find(query)
    .select('name avatar bio specializations followers')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
    
  const teacherIds = teachers.map((t) => t._id);
  
  const lessonCounts = await Lesson.aggregate([
    { $match: { teacher: { $in: teacherIds }, status: LESSON_STATUS.PUBLISHED } },
    { $group: { _id: '$teacher', count: { $sum: 1 } } },
  ]);
  
  const countMap = lessonCounts.reduce((acc, { _id, count }) => { 
    acc[_id.toString()] = count; 
    return acc; 
  }, {});
  
  const teachersWithCounts = teachers.map((t) => ({
    ...t.toObject(),
    lessonCount: countMap[t._id.toString()] || 0,
    followerCount: t.followers?.length || 0,
  }));
  
  const total = await User.countDocuments(query);
  
  res.json({ 
    success: true, 
    data: teachersWithCounts, 
    pagination: { page, limit, total, pages: Math.ceil(total / limit) } 
  });
});

exports.getTeacherProfile = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid teacher ID', 400);
  }

  const teacher = await User.findOne({
    _id: req.params.id,
    role: USER_ROLES.TEACHER,
    'verification.status': VERIFICATION_STATUS.APPROVED,
  }).select('name avatar bio specializations socialLinks website location preferences followers isOnline lastSeen createdAt');
  
  if (!teacher) {
    throw new AppError('Teacher not found', 404);
  }
  
  const lessons = await Lesson.find({ teacher: teacher._id, status: LESSON_STATUS.PUBLISHED })
    .populate('subject', 'name slug icon color')
    .select('title slug thumbnail difficulty views createdAt')
    .sort({ createdAt: -1 });
    
  const stats = {
    totalLessons: lessons.length,
    totalViews: lessons.reduce((sum, l) => sum + l.views, 0),
    subjects: [...new Set(lessons.map((l) => l.subject?.name))].filter(Boolean),
    followerCount: teacher.followers?.length || 0,
  };
  
  res.json({ success: true, data: { teacher, lessons, stats } });
});

exports.getUserProfile = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid user ID', 400);
  }

  const user = await User.findOne({ _id: req.params.id, isActive: true })
    .select('name avatar bio location website socialLinks preferences isOnline lastSeen createdAt role');
  
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (!user.preferences?.publicProfile && req.user?.id !== req.params.id) {
    throw new AppError('This profile is private', 403);
  }

  const data = {
    _id: user._id,
    name: user.name,
    avatar: user.avatar,
    bio: user.bio,
    location: user.location,
    website: user.website,
    socialLinks: user.socialLinks,
    isOnline: user.isOnline,
    lastSeen: user.lastSeen,
    createdAt: user.createdAt,
    role: user.role,
  };

  if (user.role === USER_ROLES.STUDENT) {
    const enrolledCount = await Lesson.countDocuments({ 
      _id: { $in: user.enrolledLessons },
      status: LESSON_STATUS.PUBLISHED 
    });
    data.stats = { enrolledLessons: enrolledCount };
  }

  res.json({ success: true, data });
});

exports.toggleFollowTeacher = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid teacher ID', 400);
  }

  if (req.user.role !== USER_ROLES.STUDENT) {
    throw new AppError('Only students can follow teachers', 400);
  }
  
  if (req.params.id === req.user.id) {
    throw new AppError('You cannot follow yourself', 400);
  }
  
  const teacher = await User.findOne({
    _id: req.params.id,
    role: USER_ROLES.TEACHER,
    'verification.status': VERIFICATION_STATUS.APPROVED,
  });
  
  if (!teacher) {
    throw new AppError('Teacher not found', 404);
  }
  
  const followingIndex = req.user.followingTeachers.indexOf(teacher._id);
  const followerIndex = teacher.followers ? teacher.followers.indexOf(req.user.id) : -1;
  
  if (followingIndex > -1) {
    req.user.followingTeachers.splice(followingIndex, 1);
    if (teacher.followers && followerIndex > -1) {
      teacher.followers.splice(followerIndex, 1);
    }
  } else {
    req.user.followingTeachers.push(teacher._id);
    if (!teacher.followers) teacher.followers = [];
    teacher.followers.push(req.user.id);
  }
  
  await Promise.all([req.user.save(), teacher.save()]);
  
  res.json({ 
    success: true, 
    following: followingIndex === -1, 
    followerCount: teacher.followers?.length || 0 
  });
});

exports.getFollowers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid teacher ID', 400);
  }

  const teacher = await User.findOne({ _id: req.params.id, role: USER_ROLES.TEACHER });
  
  if (!teacher) {
    throw new AppError('Teacher not found', 404);
  }
  
  const followers = await User.find({ _id: { $in: teacher.followers || [] } })
    .select('name avatar')
    .skip((page - 1) * limit)
    .limit(limit);
    
  const total = teacher.followers?.length || 0;
  
  res.json({ 
    success: true, 
    data: followers, 
    pagination: { page, limit, total, pages: Math.ceil(total / limit) } 
  });
});

exports.getFollowing = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  
  const following = await User.find({ _id: { $in: req.user.followingTeachers } })
    .select('name avatar bio specializations')
    .skip((page - 1) * limit)
    .limit(limit);
    
  const total = req.user.followingTeachers.length;
  
  res.json({ 
    success: true, 
    data: following, 
    pagination: { page, limit, total, pages: Math.ceil(total / limit) } 
  });
});

exports.getDashboard = asyncHandler(async (req, res) => {
  const user = req.user;
  
  if (user.role === USER_ROLES.STUDENT) {
    const [enrolled, completed, following] = await Promise.all([
      Lesson.find({ _id: { $in: user.enrolledLessons } })
        .populate('subject', 'name slug')
        .populate('teacher', 'name avatar')
        .select('title slug thumbnail difficulty'),
      Lesson.find({ _id: { $in: user.completedLessons } }).countDocuments(),
      User.find({ _id: { $in: user.followingTeachers } }).select('name avatar'),
    ]);
    
    return res.json({
      success: true,
      data: {
        enrolled, 
        completedCount: completed, 
        following,
        progress: user.enrolledLessons.length 
          ? Math.round((completed / user.enrolledLessons.length) * 100) 
          : 0,
      },
    });
  }
  
  if (user.role === USER_ROLES.TEACHER) {
    const lessons = await Lesson.find({ teacher: user._id })
      .populate('subject', 'name slug')
      .select('title slug status views likes enrolledStudents createdAt')
      .sort({ createdAt: -1 });
      
    const stats = {
      totalLessons: lessons.length,
      publishedLessons: lessons.filter((l) => l.status === LESSON_STATUS.PUBLISHED).length,
      totalViews: lessons.reduce((sum, l) => sum + l.views, 0),
      totalEnrollments: lessons.reduce((sum, l) => sum + (l.enrolledStudents?.length || 0), 0),
      followerCount: user.followers?.length || 0,
    };
    
    return res.json({ 
      success: true, 
      data: { lessons, stats, verification: user.verification } 
    });
  }
  
  res.json({ success: true, data: {} });
});