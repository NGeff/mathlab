const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/uploadMiddleware');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.post('/refresh', authController.refreshToken);
router.get('/me', protect, authController.getMe);
router.post('/verify-email', authController.verifyEmail);
router.post('/resend-code', authController.resendCode);
router.put('/profile', protect, authController.updateProfile);
router.put('/password', protect, authController.updatePassword);
router.put('/avatar', protect, uploadAvatar, authController.updateAvatar);
router.delete('/avatar', protect, authController.deleteAvatar);
router.delete('/account', protect, authController.deleteAccount);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);
router.post('/request-email-change', protect, authController.requestEmailChange);
router.post('/confirm-email-change', protect, authController.confirmEmailChange);

module.exports = router;