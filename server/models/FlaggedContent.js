const mongoose = require('mongoose');
const { MODERATION_STATUS } = require('../config/constants');

const flaggedContentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    contentType: {
      type: String,
      enum: ['lesson_thumbnail', 'lesson_resource', 'avatar', 'chat_image'],
      required: true,
    },
    contentUrl: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      default: '',
    },
    relatedLesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson',
    },
    relatedConversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
    },
    nsfwScores: {
      porn: { type: Number, default: 0 },
      sexy: { type: Number, default: 0 },
      hentai: { type: Number, default: 0 },
      neutral: { type: Number, default: 0 },
      drawing: { type: Number, default: 0 },
    },
    reason: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: Object.values(MODERATION_STATUS),
      default: MODERATION_STATUS.PENDING,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
    reviewNotes: {
      type: String,
      default: '',
    },
    actionTaken: {
      type: String,
      enum: ['none', 'content_removed', 'user_warned', 'user_suspended'],
      default: 'none',
    },
  },
  {
    timestamps: true,
  }
);

flaggedContentSchema.index({ user: 1 });
flaggedContentSchema.index({ status: 1 });
flaggedContentSchema.index({ createdAt: -1 });
flaggedContentSchema.index({ contentType: 1 });

module.exports = mongoose.model('FlaggedContent', flaggedContentSchema);