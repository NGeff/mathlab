module.exports = {
  USER_ROLES: {
    STUDENT: 'student',
    TEACHER: 'teacher',
    ADMIN: 'admin',
  },

  DIFFICULTY_LEVELS: {
    BEGINNER: 'beginner',
    INTERMEDIATE: 'intermediate',
    ADVANCED: 'advanced',
  },

  VERIFICATION_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
  },

  LESSON_STATUS: {
    DRAFT: 'draft',
    PUBLISHED: 'published',
    ARCHIVED: 'archived',
  },

  LESSON_VERIFICATION_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    NOT_SUBMITTED: 'not_submitted',
  },

  RESOURCE_TYPES: {
    LINK: 'link',
    PDF: 'pdf',
    DOCX: 'docx',
    TXT: 'txt',
    IMAGE: 'image',
    AUDIO: 'audio',
    VIDEO: 'video',
    DOCUMENT: 'document',
  },

  QUESTION_TYPES: {
    MULTIPLE_CHOICE: 'multiple_choice',
    TRUE_FALSE: 'true_false',
  },

  ALLOWED_FILE_TYPES: {
    documents: ['pdf', 'docx', 'doc', 'txt', 'rtf'],
    images: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'],
    audio: ['mp3', 'wav', 'ogg', 'm4a'],
  },

  MAX_FILE_SIZES: {
    image: 5 * 1024 * 1024,
    document: 10 * 1024 * 1024,
    audio: 20 * 1024 * 1024,
    avatar: 2 * 1024 * 1024,
    thumbnail: 5 * 1024 * 1024,
  },

  SUBJECT_CATEGORIES: [
    'Arithmetic',
    'Algebra',
    'Geometry',
    'Trigonometry',
    'Calculus',
    'Statistics',
    'Probability',
    'Linear Algebra',
    'Number Theory',
    'Discrete Mathematics',
  ],

  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 12,
    MAX_LIMIT: 50,
  },

  JWT_COOKIE_OPTIONS: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  },

  REFRESH_TOKEN_COOKIE_OPTIONS: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: '/',
  },

  SOCIAL_PLATFORMS: [
    'website',
    'twitter',
    'linkedin',
    'github',
    'youtube',
    'instagram',
    'facebook',
  ],

  EMAIL_COOLDOWNS: {
    VERIFICATION: 60 * 1000,
    PASSWORD_RESET: 60 * 1000,
    EMAIL_CHANGE: 60 * 1000,
  },

  TOKEN_EXPIRY: {
    ACCESS_TOKEN: 7 * 24 * 60 * 60 * 1000,
    REFRESH_TOKEN: 30 * 24 * 60 * 60 * 1000,
    PASSWORD_RESET: 60 * 60 * 1000,
    EMAIL_CHANGE: 60 * 60 * 1000,
  },

  MODERATION_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
  },

  NSFW_THRESHOLDS: {
    PORN: 0.6,
    SEXY: 0.7,
    HENTAI: 0.6,
  },

  FRIEND_STATUS: {
    PENDING: 'pending',
    ACCEPTED: 'accepted',
    REJECTED: 'rejected',
    BLOCKED: 'blocked',
  },

  GROUP_TYPES: {
    PUBLIC: 'public',
    PRIVATE: 'private',
  },

  GROUP_MEMBER_ROLES: {
    ADMIN: 'admin',
    MEMBER: 'member',
  },

  GROUP_ADD_PERMISSIONS: {
    EVERYONE: 'everyone',
    FRIENDS: 'friends',
    FOLLOWED_TEACHERS: 'followed_teachers',
  },

  RATE_LIMITS: {
    LOGIN: {
      WINDOW_MS: 15 * 60 * 1000,
      MAX: 5,
    },
    REGISTER: {
      WINDOW_MS: 60 * 60 * 1000,
      MAX: 3,
    },
    PASSWORD_RESET: {
      WINDOW_MS: 60 * 60 * 1000,
      MAX: 3,
    },
    GENERAL: {
      WINDOW_MS: 15 * 60 * 1000,
      MAX: 100,
    },
  },
};