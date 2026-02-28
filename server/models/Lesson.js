const mongoose = require('mongoose');
const slugify = require('slugify');
const { DIFFICULTY_LEVELS, LESSON_STATUS, RESOURCE_TYPES, LESSON_VERIFICATION_STATUS, QUESTION_TYPES } = require('../config/constants');

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  type: {
    type: String,
    enum: Object.values(RESOURCE_TYPES),
    required: true,
  },
  url: { type: String, required: true },
  publicId: { type: String, default: '' },
  fileSize: { type: Number, default: 0 },
  mimeType: { type: String, default: '' },
  order: { type: Number, default: 0 },
}, { _id: true });

const exampleSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  content: { type: String, default: '' },
  mediaType: {
    type: String,
    enum: ['svg', 'png', 'jpg', 'pdf', 'canvas', 'none'],
    default: 'none',
  },
  mediaUrl: { type: String, default: '' },
  mediaPublicId: { type: String, default: '' },
  svgIllustration: { type: String, default: '' },
  canvasData: { type: String, default: '' },
  order: { type: Number, default: 0 },
}, { _id: true });

const questionOptionSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true },
  isCorrect: { type: Boolean, required: true, default: false },
}, { _id: true });

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true, trim: true },
  type: {
    type: String,
    enum: Object.values(QUESTION_TYPES),
    default: QUESTION_TYPES.MULTIPLE_CHOICE,
  },
  options: [questionOptionSchema],
  explanation: { type: String, default: '', trim: true },
  points: { type: Number, default: 1, min: 1 },
  order: { type: Number, default: 0 },
}, { _id: true });

const studentAnswerSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  answers: [{
    questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
    selectedOptionId: { type: mongoose.Schema.Types.ObjectId },
    isCorrect: { type: Boolean, default: false },
    answeredAt: { type: Date, default: Date.now },
  }],
  score: { type: Number, default: 0 },
  totalQuestions: { type: Number, default: 0 },
  completedAt: { type: Date, default: Date.now },
}, { _id: true });

const verificationSchema = new mongoose.Schema({
  status: {
    type: String,
    enum: Object.values(LESSON_VERIFICATION_STATUS),
    default: LESSON_VERIFICATION_STATUS.NOT_SUBMITTED,
  },
  submittedAt: { type: Date },
  reviewedAt: { type: Date },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: { type: String, default: '' },
  notes: { type: String, default: '' },
}, { _id: false });

const lessonSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Lesson title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    slug: {
      type: String,
      unique: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    content: {
      type: String,
      default: '',
      maxlength: [50000, 'Content cannot exceed 50000 characters'],
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Teacher is required'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject is required'],
    },
    topic: {
      type: String,
      trim: true,
      default: '',
    },
    difficulty: {
      type: String,
      enum: Object.values(DIFFICULTY_LEVELS),
      default: DIFFICULTY_LEVELS.BEGINNER,
    },
    video: {
      url: { type: String, default: '' },
      provider: {
        type: String,
        enum: ['youtube', 'none'],
        default: 'none',
      },
    },
    thumbnail: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    resources: [resourceSchema],
    examples: [exampleSchema],
    questions: [questionSchema],
    studentAnswers: [studentAnswerSchema],
    status: {
      type: String,
      enum: Object.values(LESSON_STATUS),
      default: LESSON_STATUS.DRAFT,
    },
    verification: {
      type: verificationSchema,
      default: () => ({
        status: LESSON_VERIFICATION_STATUS.NOT_SUBMITTED,
      }),
    },
    tags: [{ type: String, trim: true }],
    views: { type: Number, default: 0 },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    enrolledStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    metaDescription: {
      type: String,
      maxlength: [160, 'Meta description cannot exceed 160 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

lessonSchema.virtual('likeCount').get(function () {
  return this.likes?.length || 0;
});

lessonSchema.virtual('enrollmentCount').get(function () {
  return this.enrolledStudents?.length || 0;
});

lessonSchema.virtual('resourceCount').get(function () {
  return this.resources?.length || 0;
});

lessonSchema.virtual('questionCount').get(function () {
  return this.questions?.length || 0;
});

lessonSchema.virtual('comments', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'lesson',
});

lessonSchema.pre('save', async function (next) {
  if (this.isModified('title')) {
    const baseSlug = slugify(this.title, { lower: true, strict: true });
    let slug = baseSlug;
    let count = 0;
    
    while (await mongoose.model('Lesson').findOne({ slug, _id: { $ne: this._id } })) {
      count++;
      slug = `${baseSlug}-${count}`;
    }
    this.slug = slug;
  }
  next();
});

lessonSchema.index({ teacher: 1 });
lessonSchema.index({ subject: 1 });
lessonSchema.index({ difficulty: 1 });
lessonSchema.index({ status: 1 });
lessonSchema.index({ slug: 1 });
lessonSchema.index({ 'verification.status': 1 });
lessonSchema.index({ createdAt: -1 });
lessonSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Lesson', lessonSchema);