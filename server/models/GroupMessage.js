const mongoose = require('mongoose');

const groupMessageSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      maxlength: 2000,
      trim: true,
    },
    type: {
      type: String,
      enum: ['text', 'image', 'audio'],
      default: 'text',
    },
    media: {
      url: String,
      publicId: String,
      duration: Number,
    },
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GroupMessage',
    },
    readBy: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        readAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    isEdited: {
      type: Boolean,
      default: false,
    },
    editedAt: Date,
    deletedAt: Date,
  },
  { timestamps: true }
);

groupMessageSchema.index({ group: 1, createdAt: -1 });
groupMessageSchema.index({ sender: 1 });

groupMessageSchema.methods.markAsRead = function (userId) {
  if (!this.readBy.some((r) => r.user.toString() === userId.toString())) {
    this.readBy.push({ user: userId, readAt: new Date() });
  }
};

module.exports = mongoose.model('GroupMessage', groupMessageSchema);