const express = require('express');
const router = express.Router();
const {
  getSubjects,
  getSubject,
  getSubjectLessons,
  getCategories,
  createSubject,
  updateSubject,
  deleteSubject,
  toggleActive,
  addTopic,
  removeTopic,
} = require('../controllers/subjectController');
const { protect, authorize } = require('../middleware/auth');
const { USER_ROLES } = require('../config/constants');

// Public routes
router.get('/', getSubjects);
router.get('/categories', getCategories);
router.get('/:slug', getSubject);
router.get('/:slug/lessons', getSubjectLessons);

// Admin routes
router.post('/', protect, authorize(USER_ROLES.ADMIN), createSubject);
router.put('/:id', protect, authorize(USER_ROLES.ADMIN), updateSubject);
router.delete('/:id', protect, authorize(USER_ROLES.ADMIN), deleteSubject);
router.put('/:id/toggle-active', protect, authorize(USER_ROLES.ADMIN), toggleActive);
router.post('/:id/topics', protect, authorize(USER_ROLES.ADMIN), addTopic);
router.delete('/:id/topics/:topicId', protect, authorize(USER_ROLES.ADMIN), removeTopic);

module.exports = router;