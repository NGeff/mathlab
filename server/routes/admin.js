const express = require('express');
const router = express.Router();
const {
  getStats,
  getPendingTeachers,
  verifyTeacher,
  getPendingLessons,
  verifyLesson,
  getUsers,
  getUserDetails,
  updateUser,
  toggleUserStatus,
  deleteUser,
  updateUserRole,
  getFlaggedContent,
  reviewFlaggedContent,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { USER_ROLES } = require('../config/constants');

router.use(protect, authorize(USER_ROLES.ADMIN));

router.get('/stats', getStats);
router.get('/pending-teachers', getPendingTeachers);
router.put('/verify-teacher/:id', verifyTeacher);
router.get('/pending-lessons', getPendingLessons);
router.put('/verify-lesson/:id', verifyLesson);
router.get('/users', getUsers);
router.get('/users/:id', getUserDetails);
router.put('/users/:id', updateUser);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);

router.get('/flagged-content', getFlaggedContent);
router.put('/flagged-content/:id/review', reviewFlaggedContent);

module.exports = router;