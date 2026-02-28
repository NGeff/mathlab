const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const userController = require('../controllers/userController');

router.get('/teachers', userController.getTeachers);
router.get('/teachers/:id', userController.getTeacherProfile);
router.get('/profile/:id', protect, userController.getUserProfile);
router.post('/teachers/:id/follow', protect, userController.toggleFollowTeacher);
router.get('/teachers/:id/followers', userController.getFollowers);
router.get('/following', protect, userController.getFollowing);
router.get('/dashboard', protect, userController.getDashboard);

module.exports = router;