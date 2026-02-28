const express = require('express');
const router = express.Router();
const {
  getLessons, getLesson, createLesson, updateLesson, deleteLesson, updateStatus,
  submitForVerification, enrollLesson, toggleLike, addResource, removeResource, 
  addExample, removeExample, addQuestion, updateQuestion, removeQuestion,
  submitAnswers, getStudentAnswers, getComments, createComment, updateComment, 
  deleteComment, toggleCommentLike,
} = require('../controllers/lessonController');
const { protect, requireVerifiedTeacher, optionalAuth } = require('../middleware/auth');
const { lessonValidation, handleValidation } = require('../middleware/validation');
const { uploadThumbnail } = require('../middleware/uploadMiddleware');
const { uploadImage: processImage } = require('../config/upload');

router.get('/', optionalAuth, getLessons);
router.get('/:slug', optionalAuth, getLesson);

router.post('/:id/enroll', protect, enrollLesson);
router.post('/:id/like', protect, toggleLike);

router.post('/', protect, requireVerifiedTeacher, lessonValidation, handleValidation, createLesson);
router.put('/:id', protect, updateLesson);
router.delete('/:id', protect, deleteLesson);
router.put('/:id/status', protect, updateStatus);
router.post('/:id/submit-verification', protect, submitForVerification);

router.post('/:id/resources', protect, addResource);
router.delete('/:id/resources/:resourceId', protect, removeResource);

router.post('/:id/examples', protect, addExample);
router.delete('/:id/examples/:exampleId', protect, removeExample);

router.post('/:id/questions', protect, addQuestion);
router.put('/:id/questions/:questionId', protect, updateQuestion);
router.delete('/:id/questions/:questionId', protect, removeQuestion);

router.post('/:id/submit-answers', protect, submitAnswers);
router.get('/:id/student-answers', protect, getStudentAnswers);

router.get('/:id/comments', optionalAuth, getComments);
router.post('/:id/comments', protect, createComment);
router.put('/:id/comments/:commentId', protect, updateComment);
router.delete('/:id/comments/:commentId', protect, deleteComment);
router.post('/:id/comments/:commentId/like', protect, toggleCommentLike);

router.post('/:id/thumbnail', protect, requireVerifiedTeacher, uploadThumbnail, async (req, res) => {
  const Lesson = require('../models/Lesson');
  try {
    const lesson = await Lesson.findById(req.params.id);
    
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }
    
    if (lesson.teacher.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const uploadedFile = await processImage(req.file);
    
    lesson.thumbnail = { 
      url: uploadedFile.url, 
      publicId: uploadedFile.publicId
    };
    
    await lesson.save();
    
    res.json({ success: true, thumbnail: lesson.thumbnail });
  } catch (error) {
    console.error('Thumbnail upload error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;