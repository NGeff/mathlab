const multer = require('multer');
const path = require('path');
const fs = require('fs');
const FormData = require('form-data');
const axios = require('axios');

const uploadDir = path.join(__dirname, '../uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  const allowedDocTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
  const allowedAudioTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/mp4', 'audio/webm'];

  const allAllowedTypes = [...allowedImageTypes, ...allowedDocTypes, ...allowedAudioTypes];

  if (allAllowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type: ${file.mimetype}. Allowed: images, PDFs, documents, audio`), false);
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
  fileFilter
});

async function checkNSFW(filePath) {
  const SIGHTENGINE_USER = process.env.SIGHTENGINE_USER || 'your_user_id';
  const SIGHTENGINE_SECRET = process.env.SIGHTENGINE_SECRET || 'your_secret';
  
  if (SIGHTENGINE_USER === 'your_user_id' || !SIGHTENGINE_USER) {
    console.log('⚠️  Sightengine not configured, skipping NSFW check');
    return { isSafe: true, scores: {}, modelAvailable: false };
  }

  try {
    const formData = new FormData();
    formData.append('media', fs.createReadStream(filePath));
    formData.append('models', 'nudity-2.0');
    formData.append('api_user', SIGHTENGINE_USER);
    formData.append('api_secret', SIGHTENGINE_SECRET);

    const response = await axios.post(
      'https://api.sightengine.com/1.0/check.json',
      formData,
      { headers: formData.getHeaders(), timeout: 30000 }
    );

    const data = response.data;
    
    if (data.status !== 'success') {
      throw new Error('Sightengine API error');
    }

    const scores = {
      porn: data.nudity?.sexual_activity || 0,
      sexy: data.nudity?.sexual_display || 0,
      neutral: data.nudity?.none || 0
    };

    const THRESHOLDS = {
      PORN: 0.6,
      SEXY: 0.7
    };

    const isSafe = !(
      scores.porn > THRESHOLDS.PORN ||
      scores.sexy > THRESHOLDS.SEXY
    );

    return { isSafe, scores, modelAvailable: true };
  } catch (error) {
    console.error('NSFW check error:', error.message);
    return { isSafe: true, scores: {}, error: error.message, modelAvailable: false };
  }
}

async function flagContent(userId, contentType, contentUrl, publicId, nsfwScores, relatedLesson = null, relatedConversation = null) {
  try {
    const FlaggedContent = require('../models/FlaggedContent');
    
    const reason = nsfwScores.porn !== undefined 
      ? `NSFW detected - Porn: ${(nsfwScores.porn * 100).toFixed(1)}%, Sexy: ${(nsfwScores.sexy * 100).toFixed(1)}%`
      : 'Flagged for manual review';

    const flagData = {
      user: userId,
      contentType,
      contentUrl,
      publicId,
      nsfwScores,
      reason,
    };

    if (relatedLesson) flagData.relatedLesson = relatedLesson;
    if (relatedConversation) flagData.relatedConversation = relatedConversation;

    await FlaggedContent.create(flagData);
    
    console.log(`🚩 Content flagged: ${contentType} from user ${userId}`);
  } catch (error) {
    console.error('Error flagging content:', error.message);
  }
}

function createNSFWMiddleware(contentType) {
  return async (req, res, next) => {
    if (!req.file) {
      return next();
    }

    const isImage = req.file.mimetype.startsWith('image/');
    if (!isImage) {
      return next();
    }

    try {
      const { isSafe, scores, modelAvailable } = await checkNSFW(req.file.path);

      if (!modelAvailable) {
        console.log(`⚠️  Upload allowed without NSFW check: ${contentType} (model unavailable)`);
        req.nsfwScores = {};
        return next();
      }

      if (!isSafe) {
        const tempPath = req.file.path;
        
        await flagContent(
          req.user.id,
          contentType,
          'blocked_before_upload',
          '',
          scores,
          req.params.id || null
        );

        try {
          fs.unlinkSync(tempPath);
        } catch (unlinkError) {
          console.error('Error removing flagged file:', unlinkError.message);
        }

        return res.status(400).json({
          success: false,
          message: 'Content flagged as inappropriate and has been reported to administrators',
          code: 'CONTENT_FLAGGED'
        });
      }

      console.log(`✅ Content passed NSFW check: ${contentType}`);
      req.nsfwScores = scores;
      next();
    } catch (error) {
      console.error('NSFW middleware error:', error.message);
      next();
    }
  };
}

async function postModerationCheck(userId, contentType, contentUrl, publicId, nsfwScores, relatedLesson = null, relatedConversation = null) {
  const MODERATE_THRESHOLDS = {
    PORN: 0.3,
    SEXY: 0.4
  };

  if (nsfwScores.porn > MODERATE_THRESHOLDS.PORN || nsfwScores.sexy > MODERATE_THRESHOLDS.SEXY) {
    await flagContent(userId, contentType, contentUrl, publicId, nsfwScores, relatedLesson, relatedConversation);
    console.log(`🟡 Post-moderation flag: ${contentType} (suspicious but not blocked)`);
  }
}

const uploadImage = [upload.single('image'), createNSFWMiddleware('lesson_resource')];
const uploadDocument = [upload.single('file')];
const uploadAudio = [upload.single('audio')];
const uploadAvatar = [upload.single('avatar'), createNSFWMiddleware('avatar')];
const uploadThumbnail = [upload.single('thumbnail'), createNSFWMiddleware('lesson_thumbnail')];
const uploadChatImage = [upload.single('image'), createNSFWMiddleware('chat_image')];

module.exports = {
  uploadImage,
  uploadDocument,
  uploadAudio,
  uploadAvatar,
  uploadThumbnail,
  uploadChatImage,
  checkNSFW,
  flagContent,
  postModerationCheck,
};