const mongoose = require('mongoose');
const Subject = require('../models/Subject');
const Lesson = require('../models/Lesson');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { LESSON_STATUS, PAGINATION, DIFFICULTY_LEVELS } = require('../config/constants');

const escapeRegex = (text) => {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

exports.getSubjects = asyncHandler(async (req, res) => {
  const { category, search, featured, difficulty } = req.query;
  
  const query = { isActive: true };
  
  if (category) query.category = category;
  if (featured === 'true') query.isFeatured = true;
  if (difficulty && difficulty !== 'all') query.difficulty = difficulty;
  
  if (search) {
    const sanitizedSearch = escapeRegex(search.trim().slice(0, 100));
    query.$or = [
      { name: { $regex: sanitizedSearch, $options: 'i' } },
      { description: { $regex: sanitizedSearch, $options: 'i' } },
    ];
  }

  const subjects = await Subject.find(query)
    .populate('lessonCount')
    .sort({ order: 1, name: 1 });

  res.json({ success: true, count: subjects.length, data: subjects });
});

exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Subject.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    data: categories.map((c) => ({ name: c._id, count: c.count })),
  });
});

exports.getSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({ slug: req.params.slug, isActive: true })
    .populate('prerequisites', 'name slug icon color')
    .populate('lessonCount');

  if (!subject) {
    throw new AppError('Subject not found', 404);
  }

  res.json({ success: true, data: subject });
});

exports.getSubjectLessons = asyncHandler(async (req, res) => {
  const { difficulty, teacher, sort } = req.query;
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = Math.min(parseInt(req.query.limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);

  const subject = await Subject.findOne({ slug: req.params.slug });
  if (!subject) {
    throw new AppError('Subject not found', 404);
  }

  const query = { subject: subject._id, status: LESSON_STATUS.PUBLISHED };
  
  if (difficulty) {
    if (!Object.values(DIFFICULTY_LEVELS).includes(difficulty)) {
      throw new AppError('Invalid difficulty level', 400);
    }
    query.difficulty = difficulty;
  }
  
  if (teacher) {
    if (!mongoose.Types.ObjectId.isValid(teacher)) {
      throw new AppError('Invalid teacher ID', 400);
    }
    query.teacher = teacher;
  }

  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    popular: { views: -1 },
    title: { title: 1 },
  };

  const lessons = await Lesson.find(query)
    .populate('teacher', 'name avatar')
    .select('-content -examples -resources -studentAnswers')
    .sort(sortOptions[sort] || sortOptions.newest)
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Lesson.countDocuments(query);

  res.json({
    success: true,
    subject: {
      _id: subject._id,
      name: subject.name,
      slug: subject.slug,
      description: subject.description,
      icon: subject.icon,
      color: subject.color,
      topics: subject.topics,
    },
    data: lessons,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

exports.createSubject = asyncHandler(async (req, res) => {
  const { name, description, category, icon, color, topics, difficulty, isFeatured, prerequisites } = req.body;

  if (!name || !name.trim()) {
    throw new AppError('Subject name is required', 400);
  }

  const existing = await Subject.findOne({ name: name.trim() });
  if (existing) {
    throw new AppError('Subject with this name already exists', 400);
  }

  const maxOrder = await Subject.findOne().sort({ order: -1 }).select('order');
  
  const subject = await Subject.create({
    name: name.trim(),
    description: description || '',
    category: category || 'General',
    icon: icon || 'calculator',
    color: color || '#6366f1',
    topics: topics || [],
    difficulty: difficulty || 'all',
    isFeatured: isFeatured || false,
    prerequisites: prerequisites || [],
    order: (maxOrder?.order || 0) + 1,
  });

  res.status(201).json({ success: true, data: subject });
});

exports.updateSubject = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'description', 'category', 'icon', 'color', 'topics', 
                         'order', 'isActive', 'isFeatured', 'difficulty', 'prerequisites'];
  
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid subject ID', 400);
  }

  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  if (updates.name) {
    updates.name = updates.name.trim();
    
    const existing = await Subject.findOne({ 
      name: updates.name,
      _id: { $ne: req.params.id }
    });
    
    if (existing) {
      throw new AppError('Subject with this name already exists', 400);
    }
  }

  const subject = await Subject.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!subject) {
    throw new AppError('Subject not found', 404);
  }

  res.json({ success: true, data: subject });
});

exports.deleteSubject = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid subject ID', 400);
  }

  const subject = await Subject.findById(req.params.id);

  if (!subject) {
    throw new AppError('Subject not found', 404);
  }

  const lessonCount = await Lesson.countDocuments({ subject: subject._id });
  if (lessonCount > 0) {
    throw new AppError(`Cannot delete subject with ${lessonCount} associated lessons. Archive it instead.`, 400);
  }

  await subject.deleteOne();

  res.json({ success: true, message: 'Subject deleted successfully' });
});

exports.toggleActive = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid subject ID', 400);
  }

  const subject = await Subject.findById(req.params.id);

  if (!subject) {
    throw new AppError('Subject not found', 404);
  }

  subject.isActive = !subject.isActive;
  await subject.save();

  res.json({
    success: true,
    message: `Subject ${subject.isActive ? 'activated' : 'deactivated'}`,
    data: subject,
  });
});

exports.addTopic = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  if (!name || !name.trim()) {
    throw new AppError('Topic name is required', 400);
  }

  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid subject ID', 400);
  }

  const subject = await Subject.findById(req.params.id);
  if (!subject) {
    throw new AppError('Subject not found', 404);
  }

  const maxOrder = subject.topics.length > 0 
    ? Math.max(...subject.topics.map((t) => t.order)) 
    : 0;
  
  subject.topics.push({
    name: name.trim(),
    description: description?.trim() || '',
    order: maxOrder + 1,
  });

  await subject.save();

  res.json({ success: true, data: subject });
});

exports.updateTopic = asyncHandler(async (req, res) => {
  const { name, description, order } = req.body;

  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid subject ID', 400);
  }

  const subject = await Subject.findById(req.params.id);

  if (!subject) {
    throw new AppError('Subject not found', 404);
  }

  const topic = subject.topics.id(req.params.topicId);
  
  if (!topic) {
    throw new AppError('Topic not found', 404);
  }

  if (name) topic.name = name.trim();
  if (description !== undefined) topic.description = description.trim();
  if (order !== undefined) topic.order = order;

  await subject.save();

  res.json({ success: true, data: subject });
});

exports.removeTopic = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid subject ID', 400);
  }

  const subject = await Subject.findById(req.params.id);

  if (!subject) {
    throw new AppError('Subject not found', 404);
  }

  const topicExists = subject.topics.id(req.params.topicId);
  
  if (!topicExists) {
    throw new AppError('Topic not found', 404);
  }

  subject.topics = subject.topics.filter(
    (t) => t._id.toString() !== req.params.topicId
  );

  await subject.save();

  res.json({ success: true, data: subject });
});

exports.reorderTopics = asyncHandler(async (req, res) => {
  const { topicOrders } = req.body;

  if (!topicOrders || !Array.isArray(topicOrders)) {
    throw new AppError('Topic orders array is required', 400);
  }

  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid subject ID', 400);
  }

  const subject = await Subject.findById(req.params.id);

  if (!subject) {
    throw new AppError('Subject not found', 404);
  }

  topicOrders.forEach(({ topicId, order }) => {
    const topic = subject.topics.id(topicId);
    if (topic) {
      topic.order = order;
    }
  });

  await subject.save();

  res.json({ success: true, data: subject });
});