const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const https = require('https');

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const ALLOWED_AUDIO_TYPES = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/mp4', 'audio/webm'];
const ALLOWED_DOCUMENT_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_AUDIO_SIZE = 10 * 1024 * 1024;
const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024;

function httpRequest(url, options) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    
    if (urlObj.protocol !== 'https:') {
      return reject(new Error('Only HTTPS URLs are allowed'));
    }
    
    const req = https.request(url, {
      ...options,
      rejectUnauthorized: true,
      minVersion: 'TLSv1.2'
    }, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve({ data, statusCode: res.statusCode });
      });
    });
    
    req.on('error', reject);
    
    if (options.body) {
      options.body.pipe(req);
    } else {
      req.end();
    }
  });
}

async function uploadToCatbox(filePath) {
  try {
    const form = new FormData();
    form.append('reqtype', 'fileupload');
    form.append('userhash', '');
    form.append('fileToUpload', fs.createReadStream(filePath));

    const response = await httpRequest('https://catbox.moe/user/api.php', {
      method: 'POST',
      headers: form.getHeaders(),
      body: form
    });

    const link = response.data.trim();
    
    if (!link || link.includes('error') || !link.startsWith('https://')) {
      throw new Error('Catbox upload failed');
    }

    return link;
  } catch (error) {
    console.error('Catbox error:', error.message);
    throw error;
  }
}

async function uploadToPomf(filePath) {
  try {
    const form = new FormData();
    form.append('files[]', fs.createReadStream(filePath));

    const response = await httpRequest('https://pomf2.lain.la/upload.php', {
      method: 'POST',
      headers: form.getHeaders(),
      body: form
    });

    const data = JSON.parse(response.data);
    
    if (!data.success || !data.files || !data.files[0]) {
      throw new Error('Pomf upload failed');
    }

    const url = data.files[0].url;
    if (!url.startsWith('https://')) {
      throw new Error('Invalid URL returned from Pomf');
    }

    return url;
  } catch (error) {
    console.error('Pomf error:', error.message);
    throw error;
  }
}

async function uploadFile(filePath) {
  try {
    const url = await uploadToCatbox(filePath);
    console.log('Uploaded to Catbox:', url);
    return url;
  } catch (catboxError) {
    console.log('Catbox failed, trying Pomf...');
    try {
      const url = await uploadToPomf(filePath);
      console.log('Uploaded to Pomf:', url);
      return url;
    } catch (pomfError) {
      throw new Error('All upload services failed');
    }
  }
}

function validateFile(file, type) {
  if (!file) {
    throw new Error('No file provided');
  }

  if (type === 'image') {
    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      throw new Error('Invalid image format. Allowed: JPG, PNG, GIF, WEBP');
    }
    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error('Image too large. Max 5MB');
    }
  } else if (type === 'audio') {
    if (!ALLOWED_AUDIO_TYPES.includes(file.mimetype)) {
      throw new Error('Invalid audio format. Allowed: MP3, WAV, OGG, M4A, WEBM');
    }
    if (file.size > MAX_AUDIO_SIZE) {
      throw new Error('Audio too large. Max 10MB');
    }
  } else if (type === 'document') {
    if (!ALLOWED_DOCUMENT_TYPES.includes(file.mimetype)) {
      throw new Error('Invalid document format. Allowed: PDF, DOC, DOCX, TXT');
    }
    if (file.size > MAX_DOCUMENT_SIZE) {
      throw new Error('Document too large. Max 10MB');
    }
  }
}

async function uploadImage(file) {
  try {
    validateFile(file, 'image');
    const url = await uploadFile(file.path);
    
    return {
      url,
      publicId: path.basename(url),
    };
  } finally {
    try {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    } catch (err) {
      console.error('Error deleting temp file:', err);
    }
  }
}

async function uploadAudio(file) {
  try {
    validateFile(file, 'audio');
    const url = await uploadFile(file.path);
    
    return {
      url,
      publicId: path.basename(url),
    };
  } finally {
    try {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    } catch (err) {
      console.error('Error deleting temp file:', err);
    }
  }
}

async function uploadDocument(file) {
  try {
    validateFile(file, 'document');
    const url = await uploadFile(file.path);
    
    return {
      url,
      publicId: path.basename(url),
    };
  } finally {
    try {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    } catch (err) {
      console.error('Error deleting temp file:', err);
    }
  }
}

async function uploadAvatar(file) {
  try {
    validateFile(file, 'image');
    const url = await uploadFile(file.path);
    
    return {
      url,
      publicId: path.basename(url),
    };
  } finally {
    try {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    } catch (err) {
      console.error('Error deleting temp file:', err);
    }
  }
}

async function deleteFile(publicId) {
  console.log(`Note: Cannot delete ${publicId} from free services`);
  return true;
}

const cleanupTempFiles = () => {
  const uploadsDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadsDir)) return;
  
  const now = Date.now();
  const maxAge = 60 * 60 * 1000;
  
  fs.readdir(uploadsDir, (err, files) => {
    if (err) return;
    
    files.forEach(file => {
      const filePath = path.join(uploadsDir, file);
      fs.stat(filePath, (err, stats) => {
        if (err) return;
        if (now - stats.mtimeMs > maxAge) {
          fs.unlink(filePath, () => {});
        }
      });
    });
  });
};

setInterval(cleanupTempFiles, 60 * 60 * 1000);

module.exports = {
  uploadImage,
  uploadAudio,
  uploadDocument,
  uploadAvatar,
  deleteFile,
};