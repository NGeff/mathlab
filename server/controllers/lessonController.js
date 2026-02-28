const mongoose = require('mongoose');
const Lesson = require('../models/Lesson');
const Subject = require('../models/Subject');
const Comment = require('../models/Comment');
const User = require('../models/User');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { LESSON_STATUS, PAGINATION, USER_ROLES, LESSON_VERIFICATION_STATUS, DIFFICULTY_LEVELS } = require('../config/constants');

const escapeRegex = (text) => {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

exports.getLessons = asyncHandler(async (req, res) => {
  const { subject, teacher, difficulty, search, status, sort } = req.query;
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = Math.min(parseInt(req.query.limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  
  const query = { status: LESSON_STATUS.PUBLISHED };
  
  if (subject && mongoose.Types.ObjectId.isValid(subject)) {
    query.subject = subject;
  }
  
  if (teacher && mongoose.Types.ObjectId.isValid(teacher)) {
    query.teacher = teacher;
  }
  
  if (difficulty && Object.values(DIFFICULTY_LEVELS).includes(difficulty)) {
    query.difficulty = difficulty;
  }
  
  if (search) {
    const sanitizedSearch = escapeRegex(search.trim().slice(0, 100));
    query.$or = [
      { title: { $regex: sanitizedSearch, $options: 'i' } },
      { description: { $regex: sanitizedSearch, $options: 'i' } },
      { tags: { $in: [new RegExp(sanitizedSearch, 'i')] } },
    ];
  }
  
  if (status && req.user) {
    if (req.user.role === USER_ROLES.ADMIN) {
      query.status = status;
    } else if (status === LESSON_STATUS.DRAFT && teacher === req.user.id.toString()) {
      query.status = status;
    }
  }
  
  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    popular: { views: -1 },
    title: { title: 1 },
    likes: { 'likes.length': -1 },
  };
  
  const lessons = await Lesson.find(query)
    .populate('teacher', 'name avatar')
    .populate('subject', 'name slug icon color')
    .select('-content -examples -resources -questions -studentAnswers')
    .sort(sortOptions[sort] || sortOptions.newest)
    .skip((page - 1) * limit)
    .limit(limit);
    
  const total = await Lesson.countDocuments(query);
  
  res.json({ 
    success: true, 
    data: lessons, 
    pagination: { page, limit, total, pages: Math.ceil(total / limit) } 
  });
});

exports.getLesson = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findOne({ slug: req.params.slug })
    .populate('teacher', 'name avatar bio specializations socialLinks website')
    .populate('subject', 'name slug description icon color topics')
    .select('-studentAnswers');
    
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  const isOwner = req.user && lesson.teacher._id.toString() === req.user.id;
  const isAdmin = req.user && req.user.role === USER_ROLES.ADMIN;
  
  if (lesson.status !== LESSON_STATUS.PUBLISHED && !isOwner && !isAdmin) {
    throw new AppError('Lesson not found', 404);
  }
  
  if (lesson.status === LESSON_STATUS.PUBLISHED && !isOwner) {
    lesson.views += 1;
    await lesson.save({ validateBeforeSave: false });
  }
  
  res.json({ success: true, data: lesson });
});

exports.createLesson = asyncHandler(async (req, res) => {
  const { title, description, subject: subjectId, difficulty, content, tags, topic, videoUrl } = req.body;
  
  const subject = await Subject.findById(subjectId);
  if (!subject) {
    throw new AppError('Subject not found. Please select a valid subject.', 400);
  }
  
  const lessonData = {
    title, 
    description, 
    subject: subjectId, 
    teacher: req.user.id,
    difficulty: difficulty || 'beginner', 
    content: content || '',
    tags: tags || [], 
    topic: topic || '', 
    status: LESSON_STATUS.DRAFT,
    verification: {
      status: LESSON_VERIFICATION_STATUS.NOT_SUBMITTED,
    },
  };

  if (videoUrl && videoUrl.trim()) {
    lessonData.video = {
      url: videoUrl.trim(),
      provider: 'youtube',
    };
  }

  const lesson = await Lesson.create(lessonData);
  await lesson.populate('subject', 'name slug icon color');
  
  res.status(201).json({ success: true, data: lesson });
});

exports.updateLesson = asyncHandler(async (req, res) => {
  let lesson = await Lesson.findById(req.params.id);
  
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  const isOwner = lesson.teacher.toString() === req.user.id;
  const isAdmin = req.user.role === USER_ROLES.ADMIN;
  
  if (!isOwner && !isAdmin) {
    throw new AppError('Not authorized to update this lesson', 403);
  }
  
  const forbiddenFields = ['teacher', 'views', 'likes', 'enrolledStudents', 'slug', 'verification', 'studentAnswers'];
  forbiddenFields.forEach((field) => delete req.body[field]);
  
  if (req.body.subject) {
    const subject = await Subject.findById(req.body.subject);
    if (!subject) {
      throw new AppError('Subject not found', 400);
    }
  }

  if (req.body.videoUrl !== undefined) {
    if (req.body.videoUrl && req.body.videoUrl.trim()) {
      req.body.video = {
        url: req.body.videoUrl.trim(),
        provider: 'youtube',
      };
    } else {
      req.body.video = {
        url: '',
        provider: 'none',
      };
    }
    delete req.body.videoUrl;
  }

  lesson = await Lesson.findByIdAndUpdate(
    req.params.id, 
    req.body, 
    { new: true, runValidators: true }
  ).populate('subject', 'name slug icon color');
  
  res.json({ success: true, data: lesson });
});

exports.deleteLesson = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  const isOwner = lesson.teacher.toString() === req.user.id;
  const isAdmin = req.user.role === USER_ROLES.ADMIN;
  
  if (!isOwner && !isAdmin) {
    throw new AppError('Not authorized to delete this lesson', 403);
  }
  
  const uploadService = require('../config/upload');
  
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
  
  await User.updateMany(
    { enrolledLessons: lesson._id },
    { $pull: { enrolledLessons: lesson._id, completedLessons: lesson._id } }
  );
  
  await Comment.deleteMany({ lesson: lesson._id });
  await lesson.deleteOne();
  
  res.json({ success: true, message: 'Lesson deleted' });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  
  if (!Object.values(LESSON_STATUS).includes(status)) {
    throw new AppError('Invalid status', 400);
  }
  
  const lesson = await Lesson.findById(req.params.id);
  
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  const isOwner = lesson.teacher.toString() === req.user.id;
  const isAdmin = req.user.role === USER_ROLES.ADMIN;
  
  if (!isOwner && !isAdmin) {
    throw new AppError('Not authorized', 403);
  }
  
  if (status === LESSON_STATUS.PUBLISHED && lesson.verification.status !== LESSON_VERIFICATION_STATUS.APPROVED) {
    throw new AppError('Lesson must be verified by admin before publishing', 403);
  }
  
  lesson.status = status;
  await lesson.save();
  
  res.json({ success: true, data: lesson });
});

exports.submitForVerification = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  if (lesson.teacher.toString() !== req.user.id) {
    throw new AppError('Not authorized', 403);
  }
  
  if (!lesson.thumbnail?.url) {
    throw new AppError('Please upload a thumbnail before submitting for verification', 400);
  }
  
  if (lesson.verification.status === LESSON_VERIFICATION_STATUS.PENDING) {
    throw new AppError('Lesson is already pending verification', 400);
  }
  
  lesson.verification = {
    status: LESSON_VERIFICATION_STATUS.PENDING,
    submittedAt: new Date(),
    reviewedAt: null,
    reviewedBy: null,
    rejectionReason: '',
    notes: '',
  };
  
  await lesson.save();
  
  res.json({ 
    success: true, 
    message: 'Lesson submitted for verification', 
    data: lesson 
  });
});

exports.enrollLesson = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  
  if (!lesson || lesson.status !== LESSON_STATUS.PUBLISHED) {
    throw new AppError('Lesson not found', 404);
  }
  
  if (lesson.enrolledStudents.includes(req.user.id)) {
    throw new AppError('Already enrolled', 400);
  }
  
  lesson.enrolledStudents.push(req.user.id);
  await lesson.save();
  
  req.user.enrolledLessons.push(lesson._id);
  await req.user.save();
  
  res.json({ success: true, message: 'Enrolled successfully' });
});

exports.toggleLike = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  const likeIndex = lesson.likes.indexOf(req.user.id);
  
  if (likeIndex > -1) {
    lesson.likes.splice(likeIndex, 1);
  } else {
    lesson.likes.push(req.user.id);
  }
  
  await lesson.save();
  
  res.json({ 
    success: true, 
    liked: likeIndex === -1, 
    likeCount: lesson.likes.length 
  });
});

exports.addResource = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  if (lesson.teacher.toString() !== req.user.id) {
    throw new AppError('Not authorized', 403);
  }
  
  const { title, type, url, publicId, fileSize, mimeType } = req.body;
  
  lesson.resources.push({ 
    title, 
    type, 
    url, 
    publicId: publicId || '', 
    fileSize: fileSize || 0, 
    mimeType: mimeType || '', 
    order: lesson.resources.length 
  });
  
  await lesson.save();
  
  res.json({ success: true, data: lesson });
});

exports.removeResource = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  if (lesson.teacher.toString() !== req.user.id) {
    throw new AppError('Not authorized', 403);
  }
  
  const resource = lesson.resources.id(req.params.resourceId);
  
  if (resource && resource.publicId) {
    const uploadService = require('../config/upload');
    await uploadService.deleteFile(resource.publicId);
  }
  
  lesson.resources = lesson.resources.filter(
    (r) => r._id.toString() !== req.params.resourceId
  );
  
  await lesson.save();
  
  res.json({ success: true, data: lesson.resources });
});

exports.addExample = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  if (lesson.teacher.toString() !== req.user.id) {
    throw new AppError('Not authorized', 403);
  }
  
  const { title, content, mediaType, svgIllustration } = req.body;
  
  lesson.examples.push({ 
    title, 
    content: content || '', 
    mediaType: mediaType || 'none', 
    mediaUrl: '', 
    mediaPublicId: '', 
    svgIllustration: svgIllustration || '', 
    canvasData: '', 
    order: lesson.examples.length 
  });
  
  await lesson.save();
  
  res.json({ success: true, data: lesson.examples });
});

exports.removeExample = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  if (lesson.teacher.toString() !== req.user.id) {
    throw new AppError('Not authorized', 403);
  }
  
  const example = lesson.examples.id(req.params.exampleId);
  
  if (example && example.mediaPublicId) {
    const uploadService = require('../config/upload');
    await uploadService.deleteFile(example.mediaPublicId);
  }
  
  lesson.examples = lesson.examples.filter(
    (e) => e._id.toString() !== req.params.exampleId
  );
  
  await lesson.save();
  
  res.json({ success: true, data: lesson.examples });
});

exports.addQuestion = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  if (lesson.teacher.toString() !== req.user.id) {
    throw new AppError('Not authorized', 403);
  }
  
  const { question, type, options, explanation, points } = req.body;
  
  if (!question || !question.trim()) {
    throw new AppError('Question text is required', 400);
  }
  
  if (!options || options.length < 2) {
    throw new AppError('At least 2 options are required', 400);
  }
  
  const hasCorrectAnswer = options.some(opt => opt.isCorrect);
  if (!hasCorrectAnswer) {
    throw new AppError('At least one correct answer must be marked', 400);
  }
  
  lesson.questions.push({
    question: question.trim(),
    type: type || 'multiple_choice',
    options: options.map(opt => ({
      text: opt.text.trim(),
      isCorrect: opt.isCorrect || false,
    })),
    explanation: explanation || '',
    points: points || 1,
    order: lesson.questions.length,
  });
  
  await lesson.save();
  
  res.json({ success: true, data: lesson.questions });
});

exports.updateQuestion = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  if (lesson.teacher.toString() !== req.user.id) {
    throw new AppError('Not authorized', 403);
  }
  
  const questionIndex = lesson.questions.findIndex(
    q => q._id.toString() === req.params.questionId
  );
  
  if (questionIndex === -1) {
    throw new AppError('Question not found', 404);
  }
  
  const { question, type, options, explanation, points } = req.body;
  
  if (options && options.length < 2) {
    throw new AppError('At least 2 options are required', 400);
  }
  
  if (options) {
    const hasCorrectAnswer = options.some(opt => opt.isCorrect);
    if (!hasCorrectAnswer) {
      throw new AppError('At least one correct answer must be marked', 400);
    }
  }
  
  if (question) lesson.questions[questionIndex].question = question.trim();
  if (type) lesson.questions[questionIndex].type = type;
  if (options) {
    lesson.questions[questionIndex].options = options.map(opt => ({
      text: opt.text.trim(),
      isCorrect: opt.isCorrect || false,
    }));
  }
  if (explanation !== undefined) lesson.questions[questionIndex].explanation = explanation;
  if (points) lesson.questions[questionIndex].points = points;
  
  await lesson.save();
  
  res.json({ success: true, data: lesson.questions });
});

exports.removeQuestion = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  if (lesson.teacher.toString() !== req.user.id) {
    throw new AppError('Not authorized', 403);
  }
  
  lesson.questions = lesson.questions.filter(
    (q) => q._id.toString() !== req.params.questionId
  );
  
  await lesson.save();
  
  res.json({ success: true, data: lesson.questions });
});

exports.submitAnswers = asyncHandler(async (req, res) => {
  const { answers } = req.body;
  
  if (!answers || !Array.isArray(answers)) {
    throw new AppError('Answers array is required', 400);
  }
  
  const lesson = await Lesson.findById(req.params.id);
  if (!lesson) throw new AppError('Lesson not found', 404);
  
  let score = 0;
  const processedAnswers = answers.map(answer => {
    const question = lesson.questions.id(answer.questionId);
    if (!question) return null;
    
    const selectedOption = question.options.id(answer.selectedOptionId);
    const isCorrect = selectedOption ? selectedOption.isCorrect : false;
    
    if (isCorrect) {
      score += question.points;
    }
    
    return {
      questionId: answer.questionId,
      selectedOptionId: answer.selectedOptionId,
      isCorrect,
      answeredAt: new Date(),
    };
  }).filter(Boolean);
  
  const studentAnswer = {
    student: req.user.id,
    answers: processedAnswers,
    score,
    totalQuestions: lesson.questions.length,
    completedAt: new Date(),
  };
  
  await Lesson.findOneAndUpdate(
    { _id: req.params.id },
    { $pull: { studentAnswers: { student: req.user.id } } },
    { new: false }
  );
  
  await Lesson.findByIdAndUpdate(
    req.params.id,
    { $push: { studentAnswers: studentAnswer } }
  );
  
  const totalPoints = lesson.questions.reduce((sum, q) => sum + q.points, 0);
  const percentage = totalPoints > 0 ? (score / totalPoints * 100).toFixed(2) : 0;
  
  res.json({ 
    success: true, 
    data: { 
      score, 
      totalQuestions: lesson.questions.length,
      percentage,
      answers: processedAnswers,
    } 
  });
});

exports.getStudentAnswers = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  const studentAnswer = lesson.studentAnswers.find(
    sa => sa.student.toString() === req.user.id
  );
  
  if (!studentAnswer) {
    return res.json({ success: true, data: null });
  }
  
  res.json({ success: true, data: studentAnswer });
});

exports.getLessonStudentAnswers = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id)
    .populate('studentAnswers.student', 'name avatar email');
    
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  
  if (lesson.teacher.toString() !== req.user.id && req.user.role !== USER_ROLES.ADMIN) {
    throw new AppError('Not authorized', 403);
  }
  
  res.json({ 
    success: true, 
    data: lesson.studentAnswers 
  });
});

exports.getComments = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  
  const lesson = await Lesson.findById(req.params.id);
  if (!lesson) throw new AppError('Lesson not found', 404);
  
  const comments = await Comment.find({ 
    lesson: req.params.id, 
    parentComment: null, 
    isDeleted: false 
  })
    .populate('user', 'name avatar role')
    .populate({ 
      path: 'replies', 
      match: { isDeleted: false }, 
      populate: { path: 'user', select: 'name avatar role' }, 
      options: { sort: { createdAt: 1 } } 
    })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
    
  const total = await Comment.countDocuments({ 
    lesson: req.params.id, 
    parentComment: null, 
    isDeleted: false 
  });
  
  res.json({ 
    success: true, 
    data: comments, 
    pagination: { page, limit, total, pages: Math.ceil(total / limit) } 
  });
});

exports.createComment = asyncHandler(async (req, res) => {
  const { content, parentCommentId } = req.body;
  
  if (!content?.trim()) {
    throw new AppError('Comment content is required', 400);
  }
  
  const sanitizedContent = content.trim().slice(0, 1000);
  
  const lesson = await Lesson.findById(req.params.id);
  if (!lesson || lesson.status !== LESSON_STATUS.PUBLISHED) {
    throw new AppError('Lesson not found', 404);
  }
  
  if (parentCommentId) {
    const parentComment = await Comment.findOne({ 
      _id: parentCommentId, 
      lesson: req.params.id, 
      isDeleted: false 
    });
    if (!parentComment) {
      throw new AppError('Parent comment not found', 404);
    }
  }
  
  const comment = await Comment.create({ 
    content: sanitizedContent, 
    user: req.user.id, 
    lesson: req.params.id, 
    parentComment: parentCommentId || null 
  });
  
  await comment.populate('user', 'name avatar role');
  
  res.status(201).json({ success: true, data: comment });
});

exports.updateComment = asyncHandler(async (req, res) => {
  const { content } = req.body;
  
  if (!content?.trim()) {
    throw new AppError('Comment content is required', 400);
  }
  
  const sanitizedContent = content.trim().slice(0, 1000);
  
  const comment = await Comment.findOne({ 
    _id: req.params.commentId, 
    lesson: req.params.id, 
    isDeleted: false 
  });
  
  if (!comment) {
    throw new AppError('Comment not found', 404);
  }
  
  const isCommentOwner = comment.user.toString() === req.user.id;
  const isAdmin = req.user.role === USER_ROLES.ADMIN;
  
  if (!isCommentOwner && !isAdmin) {
    throw new AppError('Not authorized to edit this comment', 403);
  }
  
  comment.content = sanitizedContent;
  comment.isEdited = true;
  await comment.save();
  await comment.populate('user', 'name avatar role');
  
  res.json({ success: true, data: comment });
});

exports.deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findOne({ 
    _id: req.params.commentId, 
    lesson: req.params.id 
  });
  
  if (!comment) {
    throw new AppError('Comment not found', 404);
  }
  
  const lesson = await Lesson.findById(req.params.id);
  const isCommentOwner = comment.user.toString() === req.user.id;
  const isLessonOwner = lesson && lesson.teacher.toString() === req.user.id;
  const isAdmin = req.user.role === USER_ROLES.ADMIN;
  
  if (!isCommentOwner && !isLessonOwner && !isAdmin) {
    throw new AppError('Not authorized', 403);
  }
  
  comment.isDeleted = true;
  comment.content = '[Comment deleted]';
  await comment.save();
  
  res.json({ success: true, message: 'Comment deleted' });
});

exports.toggleCommentLike = asyncHandler(async (req, res) => {
  const comment = await Comment.findOne({ 
    _id: req.params.commentId, 
    lesson: req.params.id, 
    isDeleted: false 
  });
  
  if (!comment) {
    throw new AppError('Comment not found', 404);
  }
  
  const likeIndex = comment.likes.indexOf(req.user.id);
  
  if (likeIndex > -1) {
    comment.likes.splice(likeIndex, 1);
  } else {
    comment.likes.push(req.user.id);
  }
  
  await comment.save();
  
  res.json({ 
    success: true, 
    liked: likeIndex === -1, 
    likeCount: comment.likes.length 
  });
});