const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { USER_ROLES, VERIFICATION_STATUS, SOCIAL_PLATFORMS, GROUP_ADD_PERMISSIONS } = require('../config/constants');

const BCRYPT_ROUNDS = process.env.NODE_ENV === 'production' ? 14 : 12;

const socialLinkSchema = new mongoose.Schema({
  platform: { type: String, enum: SOCIAL_PLATFORMS, required: true },
  url: { type: String, required: true, trim: true },
}, { _id: false });

const educationSchema = new mongoose.Schema({
  degree: { type: String, required: true, trim: true },
  institution: { type: String, required: true, trim: true },
  fieldOfStudy: { type: String, trim: true },
  startYear: { type: Number },
  endYear: { type: Number },
  isCurrent: { type: Boolean, default: false },
}, { _id: false });

const documentSchema = new mongoose.Schema({
  type: { type: String, enum: ['diploma', 'certificate', 'license', 'other'], required: true },
  name: { type: String, required: true, trim: true },
  url: { type: String, required: true },
  publicId: { type: String },
  uploadedAt: { type: Date, default: Date.now },
}, { _id: false });

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: [100, 'Name cannot exceed 100 characters'] },
    email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'] },
    password: { type: String, required: [true, 'Password is required'], minlength: [8, 'Password must be at least 8 characters'], select: false },
    role: { type: String, enum: Object.values(USER_ROLES), default: USER_ROLES.STUDENT },
    avatar: { url: { type: String, default: '' }, publicId: { type: String, default: '' } },
    bio: { type: String, maxlength: [1000, 'Bio cannot exceed 1000 characters'], default: '' },
    socialLinks: [socialLinkSchema],
    website: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, maxlength: [100, 'Location cannot exceed 100 characters'], default: '' },
    phone: { type: String, trim: true, maxlength: [20, 'Phone cannot exceed 20 characters'], default: '' },
    isEmailVerified: { type: Boolean, default: false },
    emailVerification: {
      code: { type: String, select: false },
      expiresAt: { type: Date, select: false },
      attempts: { type: Number, default: 0, select: false },
      lastSentAt: { type: Date, select: false },
    },
    passwordReset: {
      token: { type: String, select: false },
      expiresAt: { type: Date, select: false },
      lastSentAt: { type: Date, select: false },
    },
    emailChange: {
      newEmail: { type: String, select: false },
      code: { type: String, select: false },
      expiresAt: { type: Date, select: false },
      lastSentAt: { type: Date, select: false },
    },
    refreshTokens: [{
      token: { type: String, select: false },
      expiresAt: { type: Date },
      createdAt: { type: Date, default: Date.now }
    }],
    verification: {
      status: { type: String, enum: Object.values(VERIFICATION_STATUS), default: VERIFICATION_STATUS.PENDING },
      submittedAt: Date,
      reviewedAt: Date,
      reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      credentials: { type: String, default: '' },
      rejectionReason: { type: String, default: '' },
      documentNumber: { type: String, trim: true, default: '' },
      education: { type: [educationSchema], default: [] },
      experience: { years: { type: Number, min: 0, default: 0 }, description: { type: String, maxlength: 2000, default: '' } },
      documents: { type: [documentSchema], default: [] },
    },
    specializations: [{ type: String, trim: true }],
    enrolledLessons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }],
    completedLessons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }],
    followingTeachers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isActive: { type: Boolean, default: true },
    isOnline: { type: Boolean, default: false },
    lastSeen: { type: Date, default: Date.now },
    lastLogin: Date,
    preferences: {
      emailNotifications: { type: Boolean, default: true },
      publicProfile: { type: Boolean, default: true },
      allowMessages: { type: Boolean, default: true },
      allowFollows: { type: Boolean, default: true },
      messageNotifications: { type: Boolean, default: true },
      groupAddPermission: { 
        type: String, 
        enum: Object.values(GROUP_ADD_PERMISSIONS), 
        default: GROUP_ADD_PERMISSIONS.EVERYONE 
      },
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

userSchema.virtual('lessons', { ref: 'Lesson', localField: '_id', foreignField: 'teacher' });
userSchema.virtual('followerCount').get(function () { return this.followers?.length || 0; });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    this.password = await bcrypt.hash(this.password, BCRYPT_ROUNDS);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.generateAuthToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role, type: 'access' }, 
    process.env.JWT_SECRET, 
    { expiresIn: '15m' }
  );
};

userSchema.methods.generateRefreshToken = function () {
  const refreshToken = crypto.randomBytes(64).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
  
  this.refreshTokens.push({
    token: hashedToken,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  });
  
  return refreshToken;
};

userSchema.methods.verifyRefreshToken = function (token) {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  
  const tokenDoc = this.refreshTokens.find(
    t => t.token === hashedToken && t.expiresAt > new Date()
  );
  
  return !!tokenDoc;
};

userSchema.methods.revokeRefreshToken = function (token) {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  this.refreshTokens = this.refreshTokens.filter(t => t.token !== hashedToken);
};

userSchema.methods.revokeAllRefreshTokens = function () {
  this.refreshTokens = [];
};

userSchema.methods.isVerifiedTeacher = function () {
  return this.role === USER_ROLES.TEACHER && this.verification.status === VERIFICATION_STATUS.APPROVED;
};

userSchema.methods.setVerificationCode = function (code) {
  this.emailVerification = { code, expiresAt: new Date(Date.now() + 10 * 60 * 1000), attempts: 0, lastSentAt: new Date() };
};

userSchema.methods.verifyCode = function (code) {
  if (!this.emailVerification.code) return { valid: false, reason: 'No code set' };
  if (this.emailVerification.attempts >= 5) return { valid: false, reason: 'Too many attempts' };
  if (new Date() > this.emailVerification.expiresAt) return { valid: false, reason: 'Code expired' };
  if (this.emailVerification.code !== code) { this.emailVerification.attempts += 1; return { valid: false, reason: 'Invalid code' }; }
  return { valid: true };
};

userSchema.methods.setPasswordResetToken = function () {
  const token = crypto.randomBytes(32).toString('hex');
  this.passwordReset = {
    token: crypto.createHash('sha256').update(token).digest('hex'),
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    lastSentAt: new Date(),
  };
  return token;
};

userSchema.methods.verifyPasswordResetToken = function (token) {
  if (!this.passwordReset?.token) return { valid: false, reason: 'No token set' };
  if (new Date() > this.passwordReset.expiresAt) return { valid: false, reason: 'Token expired' };
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  if (this.passwordReset.token !== hashedToken) return { valid: false, reason: 'Invalid token' };
  return { valid: true };
};

userSchema.methods.setEmailChangeCode = function (newEmail, code) {
  this.emailChange = {
    newEmail,
    code,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    lastSentAt: new Date(),
  };
};

userSchema.methods.verifyEmailChangeCode = function (code) {
  if (!this.emailChange?.code) return { valid: false, reason: 'No code set' };
  if (new Date() > this.emailChange.expiresAt) return { valid: false, reason: 'Code expired' };
  if (this.emailChange.code !== code) return { valid: false, reason: 'Invalid code' };
  return { valid: true };
};

userSchema.methods.canReceiveMessagesFrom = function (senderId) {
  if (!this.preferences.allowMessages) return false;
  if (this.role === USER_ROLES.TEACHER && !this.isVerifiedTeacher()) return false;
  return true;
};

userSchema.methods.canBeAddedToGroup = async function (adderId) {
  const permission = this.preferences.groupAddPermission;

  if (permission === GROUP_ADD_PERMISSIONS.EVERYONE) {
    return true;
  }

  if (!adderId) {
    return permission === GROUP_ADD_PERMISSIONS.EVERYONE;
  }

  if (permission === GROUP_ADD_PERMISSIONS.FRIENDS) {
    const Friend = require('./Friend');
    const friendship = await Friend.findOne({
      $or: [
        { requester: this._id, recipient: adderId, status: 'accepted' },
        { requester: adderId, recipient: this._id, status: 'accepted' },
      ],
    });
    return !!friendship;
  }

  if (permission === GROUP_ADD_PERMISSIONS.FOLLOWED_TEACHERS) {
    return this.followingTeachers.some(t => t.toString() === adderId.toString());
  }

  return false;
};

userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.emailVerification;
  delete user.passwordReset;
  delete user.emailChange;
  delete user.refreshTokens;
  return user;
};

userSchema.index({ email: 1 });
userSchema.index({ role: 1, 'verification.status': 1 });
userSchema.index({ name: 'text', bio: 'text' });
userSchema.index({ followers: 1 });

module.exports = mongoose.model('User', userSchema);