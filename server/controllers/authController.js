const User = require('../models/User');
const Lesson = require('../models/Lesson');
const Comment = require('../models/Comment');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { USER_ROLES, VERIFICATION_STATUS, JWT_COOKIE_OPTIONS, REFRESH_TOKEN_COOKIE_OPTIONS, EMAIL_COOLDOWNS, GROUP_ADD_PERMISSIONS } = require('../config/constants');
const uploadService = require('../config/upload');
const { sendVerificationEmail, sendPasswordResetEmail, sendEmailChangeVerification, generateVerificationCode } = require('../config/mailer');

const sendTokenResponse = (user, statusCode, res) => {
  const accessToken = user.generateAuthToken();
  const refreshToken = user.generateRefreshToken();
  
  user.save({ validateBeforeSave: false }).catch(err => console.error('Error saving refresh token:', err));
  
  const userResponse = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    bio: user.bio,
    socialLinks: user.socialLinks,
    website: user.website,
    location: user.location,
    isEmailVerified: user.isEmailVerified,
    ...(user.role === USER_ROLES.TEACHER && {
      verification: user.verification,
      specializations: user.specializations,
    }),
    createdAt: user.createdAt,
  };
  
  res.status(statusCode)
    .cookie('token', accessToken, JWT_COOKIE_OPTIONS)
    .cookie('refreshToken', refreshToken, REFRESH_TOKEN_COOKIE_OPTIONS)
    .json({ success: true, token: accessToken, user: userResponse });
};

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, credentials, specializations, bio } = req.body;
  
  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });
  
  if (existingUser) {
    if (!existingUser.isEmailVerified) {
      const code = generateVerificationCode();
      existingUser.setVerificationCode(code);
      await existingUser.save({ validateBeforeSave: false });
      await sendVerificationEmail(existingUser.email, existingUser.name, code);
      return res.status(200).json({ 
        success: true, 
        message: 'Verification code resent to your email', 
        pendingVerification: true, 
        email: existingUser.email 
      });
    }
    throw new AppError('Email already registered', 400);
  }
  
  const isTeacherRegistration = credentials || (specializations && specializations.length > 0);
  
  const userData = {
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: isTeacherRegistration ? USER_ROLES.TEACHER : USER_ROLES.STUDENT,
    bio: bio || '',
    isEmailVerified: false,
  };
  
  if (isTeacherRegistration) {
    userData.verification = { 
      status: VERIFICATION_STATUS.PENDING, 
      submittedAt: new Date(), 
      credentials: credentials || '' 
    };
    userData.specializations = specializations || [];
  }
  
  const code = generateVerificationCode();
  const user = new User(userData);
  user.setVerificationCode(code);
  await user.save();
  await sendVerificationEmail(user.email, user.name, code);
  
  res.status(201).json({ 
    success: true, 
    message: 'Account created! Please check your email for verification code.', 
    pendingVerification: true, 
    email: user.email 
  });
});

exports.verifyEmail = asyncHandler(async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) throw new AppError('Email and code are required', 400);
  
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+emailVerification.code +emailVerification.expiresAt +emailVerification.attempts');
  
  if (!user) throw new AppError('User not found', 404);
  if (user.isEmailVerified) throw new AppError('Email already verified', 400);
  
  const result = user.verifyCode(code);
  if (!result.valid) {
    await user.save({ validateBeforeSave: false });
    if (result.reason === 'Too many attempts') throw new AppError('Too many failed attempts. Please request a new code.', 429);
    if (result.reason === 'Code expired') throw new AppError('Verification code has expired. Please request a new one.', 400);
    throw new AppError('Invalid verification code', 400);
  }
  
  user.isEmailVerified = true;
  user.emailVerification = undefined;
  await user.save({ validateBeforeSave: false });
  sendTokenResponse(user, 200, res);
});

exports.resendCode = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new AppError('Email is required', 400);
  
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+emailVerification.lastSentAt');
  
  if (!user) throw new AppError('User not found', 404);
  if (user.isEmailVerified) throw new AppError('Email already verified', 400);
  
  if (user.emailVerification?.lastSentAt) {
    const timeSinceLastSent = Date.now() - new Date(user.emailVerification.lastSentAt).getTime();
    const waitTime = EMAIL_COOLDOWNS?.VERIFICATION || 60000;
    if (timeSinceLastSent < waitTime) {
      const secondsLeft = Math.ceil((waitTime - timeSinceLastSent) / 1000);
      throw new AppError(`Please wait ${secondsLeft} seconds before requesting a new code`, 429);
    }
  }
  
  const code = generateVerificationCode();
  user.setVerificationCode(code);
  await user.save({ validateBeforeSave: false });
  await sendVerificationEmail(user.email, user.name, code);
  
  res.json({ success: true, message: 'New verification code sent to your email' });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Please provide email and password', 400);
  
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid credentials', 401);
  }
  
  if (!user.isEmailVerified) {
    const code = generateVerificationCode();
    user.setVerificationCode(code);
    await user.save({ validateBeforeSave: false });
    await sendVerificationEmail(user.email, user.name, code);
    return res.status(403).json({ 
      success: false, 
      message: 'Please verify your email first. A new code has been sent.', 
      pendingVerification: true, 
      email: user.email 
    });
  }
  
  if (!user.isActive) throw new AppError('Account is deactivated. Please contact support.', 401);
  
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });
  sendTokenResponse(user, 200, res);
});

exports.refreshToken = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  
  if (!refreshToken) {
    throw new AppError('Refresh token required', 401);
  }

  let decoded;
  try {
    decoded = require('jsonwebtoken').verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch (error) {
    throw new AppError('Invalid refresh token', 401);
  }
  
  const user = await User.findById(decoded.id).select('+refreshTokens');
  
  if (!user || !user.isActive || !user.verifyRefreshToken(refreshToken)) {
    throw new AppError('Invalid refresh token', 401);
  }
  
  user.revokeRefreshToken(refreshToken);
  
  sendTokenResponse(user, 200, res);
});

exports.logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  
  if (refreshToken && req.user) {
    const user = await User.findById(req.user.id).select('+refreshTokens');
    if (user) {
      user.revokeRefreshToken(refreshToken);
      await user.save({ validateBeforeSave: false });
    }
  }
  
  res.cookie('token', '', { expires: new Date(0), httpOnly: true });
  res.cookie('refreshToken', '', { expires: new Date(0), httpOnly: true, path: '/api/auth/refresh' });
  res.json({ success: true, message: 'Logged out successfully' });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new AppError('Email is required', 400);
  
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordReset.lastSentAt');
  
  if (!user) {
    return res.json({ 
      success: true, 
      message: 'If an account exists with this email, you will receive a password reset link' 
    });
  }
  
  if (user.passwordReset?.lastSentAt) {
    const timeSinceLastSent = Date.now() - new Date(user.passwordReset.lastSentAt).getTime();
    const waitTime = EMAIL_COOLDOWNS?.PASSWORD_RESET || 60000;
    if (timeSinceLastSent < waitTime) {
      const secondsLeft = Math.ceil((waitTime - timeSinceLastSent) / 1000);
      throw new AppError(`Please wait ${secondsLeft} seconds before requesting another reset link`, 429);
    }
  }
  
  const resetToken = user.setPasswordResetToken();
  await user.save({ validateBeforeSave: false });
  
  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;
  await sendPasswordResetEmail(user.email, user.name, resetUrl);
  
  res.json({ 
    success: true, 
    message: 'If an account exists with this email, you will receive a password reset link' 
  });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  
  if (!password) throw new AppError('Password is required', 400);
  if (password.length < 12) throw new AppError('Password must be at least 12 characters', 400);
  
  const hashedToken = require('crypto').createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({ 
    'passwordReset.token': hashedToken, 
    'passwordReset.expiresAt': { $gt: Date.now() } 
  }).select('+passwordReset.token +passwordReset.expiresAt +refreshTokens');
  
  if (!user) throw new AppError('Invalid or expired reset token', 400);
  
  user.password = password;
  user.passwordReset = undefined;
  user.revokeAllRefreshTokens();
  await user.save();
  
  sendTokenResponse(user, 200, res);
});

exports.requestEmailChange = asyncHandler(async (req, res) => {
  const { newEmail, password } = req.body;
  if (!newEmail || !password) throw new AppError('New email and password are required', 400);
  
  const user = await User.findById(req.user.id).select('+password +emailChange.lastSentAt');
  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new AppError('Password is incorrect', 400);
  
  const normalizedEmail = newEmail.toLowerCase().trim();
  if (normalizedEmail === user.email) throw new AppError('New email must be different from current email', 400);
  
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) throw new AppError('Email is already in use', 400);
  
  if (user.emailChange?.lastSentAt) {
    const timeSinceLastSent = Date.now() - new Date(user.emailChange.lastSentAt).getTime();
    const waitTime = EMAIL_COOLDOWNS?.EMAIL_CHANGE || 60000;
    if (timeSinceLastSent < waitTime) {
      const secondsLeft = Math.ceil((waitTime - timeSinceLastSent) / 1000);
      throw new AppError(`Please wait ${secondsLeft} seconds before requesting another code`, 429);
    }
  }
  
  const code = generateVerificationCode();
  user.setEmailChangeCode(normalizedEmail, code);
  await user.save({ validateBeforeSave: false });
  await sendEmailChangeVerification(normalizedEmail, user.name, code);
  
  res.json({ success: true, message: 'Verification code sent to your new email address' });
});

exports.confirmEmailChange = asyncHandler(async (req, res) => {
  const { code } = req.body;
  if (!code) throw new AppError('Verification code is required', 400);
  
  const user = await User.findById(req.user.id).select('+emailChange.newEmail +emailChange.code +emailChange.expiresAt');
  if (!user.emailChange?.newEmail) throw new AppError('No email change request found', 400);
  
  const result = user.verifyEmailChangeCode(code);
  if (!result.valid) {
    if (result.reason === 'Code expired') throw new AppError('Verification code has expired. Please request a new one.', 400);
    throw new AppError('Invalid verification code', 400);
  }
  
  const existingUser = await User.findOne({ email: user.emailChange.newEmail });
  if (existingUser) throw new AppError('Email is already in use', 400);
  
  user.email = user.emailChange.newEmail;
  user.emailChange = undefined;
  await user.save({ validateBeforeSave: false });
  sendTokenResponse(user, 200, res);
});

exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)
    .populate('enrolledLessons', 'title slug thumbnail')
    .populate('followingTeachers', 'name avatar');
  res.json({ success: true, user });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'bio', 'specializations', 'socialLinks', 'website', 'location'];
  const updates = {};
  
  allowedFields.forEach((field) => { 
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field]; 
    }
  });
  
  if (req.body.preferences) {
    const allowedPreferences = [
      'emailNotifications',
      'publicProfile', 
      'allowMessages',
      'allowFollows',
      'messageNotifications',
      'groupAddPermission'
    ];
    
    const preferencesUpdate = {};
    allowedPreferences.forEach(pref => {
      if (req.body.preferences[pref] !== undefined) {
        if (pref === 'groupAddPermission') {
          if (!Object.values(GROUP_ADD_PERMISSIONS).includes(req.body.preferences[pref])) {
            throw new AppError('Invalid group add permission', 400);
          }
        } else if (typeof req.body.preferences[pref] !== 'boolean') {
          throw new AppError(`${pref} must be a boolean`, 400);
        }
        preferencesUpdate[pref] = req.body.preferences[pref];
      }
    });
    
    if (Object.keys(preferencesUpdate).length > 0) {
      updates.preferences = preferencesUpdate;
    }
  }
  
  if (updates.socialLinks) {
    if (!Array.isArray(updates.socialLinks)) throw new AppError('Social links must be an array', 400);
    updates.socialLinks = updates.socialLinks
      .filter((link) => link.platform && link.url)
      .map(link => ({
        platform: link.platform,
        url: link.url.trim()
      }));
  }
  
  const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
  res.json({ success: true, user });
});

exports.updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Please upload an image', 400);

  if (req.user.avatar?.publicId) {
    await uploadService.deleteFile(req.user.avatar.publicId);
  }

  const result = await uploadService.uploadAvatar(req.file);

  req.user.avatar = {
    url: result.url,
    publicId: result.publicId,
  };

  await req.user.save();
  res.json({ success: true, data: req.user.avatar, message: 'Avatar updated successfully' });
});

exports.deleteAvatar = asyncHandler(async (req, res) => {
  if (!req.user.avatar?.publicId) throw new AppError('No avatar to delete', 400);

  await uploadService.deleteFile(req.user.avatar.publicId);

  req.user.avatar = { url: '', publicId: '' };
  await req.user.save();
  res.json({ success: true, message: 'Avatar deleted successfully' });
});

exports.updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new AppError('Please provide current and new password', 400);
  if (newPassword.length < 12) throw new AppError('New password must be at least 12 characters', 400);
  
  const user = await User.findById(req.user.id).select('+password +refreshTokens');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw new AppError('Current password is incorrect', 400);
  
  user.password = newPassword;
  user.revokeAllRefreshTokens();
  await user.save();
  
  sendTokenResponse(user, 200, res);
});

exports.deleteAccount = asyncHandler(async (req, res) => {
  const { password } = req.body;
  const user = await User.findById(req.user.id).select('+password');
  
  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new AppError('Password is incorrect', 400);
  
  if (user.role === USER_ROLES.TEACHER) {
    const lessons = await Lesson.find({ teacher: user._id });
    const uploadService = require('../config/upload');
    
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
      
      await Comment.deleteMany({ lesson: lesson._id });
    }
    await Lesson.deleteMany({ teacher: user._id });
  }
  
  await Comment.updateMany({ user: user._id }, { $set: { content: '[Deleted user]', isDeleted: true } });
  await Message.updateMany({ sender: user._id }, { $set: { content: '[Deleted user]', deletedAt: new Date() } });
  
  const userConversations = await Conversation.find({ participants: user._id });
  for (const conv of userConversations) {
    const otherParticipants = conv.participants.filter(p => p.toString() !== user._id.toString());
    if (otherParticipants.length === 0) {
      await Message.deleteMany({ conversation: conv._id });
      await conv.deleteOne();
    }
  }
  
  await User.updateMany({ followingTeachers: user._id }, { $pull: { followingTeachers: user._id } });
  await User.updateMany({ followers: user._id }, { $pull: { followers: user._id } });
  await Lesson.updateMany({ enrolledStudents: user._id }, { $pull: { enrolledStudents: user._id } });
  await Lesson.updateMany({ likes: user._id }, { $pull: { likes: user._id } });
  
  await user.deleteOne();
  
  res.cookie('token', '', { expires: new Date(0), httpOnly: true });
  res.cookie('refreshToken', '', { expires: new Date(0), httpOnly: true, path: '/api/auth/refresh' });
  res.json({ success: true, message: 'Account deleted successfully' });
});