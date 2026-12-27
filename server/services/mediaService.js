const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');

const ALLOWED_FOLDERS = new Set(['general', 'profile', 'projects', 'certifications', 'resume']);

function sanitizeFolder(folder) {
  const normalized = String(folder || 'general').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const sub = ALLOWED_FOLDERS.has(normalized) ? normalized : 'general';
  return `${env.cloudinary.folder}/${sub}`;
}

function assertCloudinary() {
  if (!isCloudinaryConfigured) {
    throw new AppError(
      'Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.',
      503
    );
  }
}

function uploadBufferToCloudinary(buffer, options = {}) {
  assertCloudinary();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) {
        return reject(new AppError(`Media upload failed: ${error.message}`, 502));
      }
      return resolve(result);
    });
    stream.end(buffer);
  });
}

async function uploadImage(file, folder = 'general') {
  if (!file || !file.buffer) {
    throw new AppError('No image file received.', 400);
  }

  const result = await uploadBufferToCloudinary(file.buffer, {
    folder: sanitizeFolder(folder),
    resource_type: 'image',
    transformation: [{ fetch_format: 'auto', quality: 'auto' }],
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
    resourceType: 'image',
  };
}

async function uploadResume(file) {
  if (!file || !file.buffer) {
    throw new AppError('No resume file received.', 400);
  }

  const safeBaseName = (file.originalname || 'resume')
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 60);
  const ext = (file.originalname || 'pdf').split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '');

  const result = await uploadBufferToCloudinary(file.buffer, {
    folder: sanitizeFolder('resume'),
    resource_type: 'raw',
    public_id: `${safeBaseName}_${Date.now()}.${ext || 'pdf'}`,
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    originalName: file.originalname,
    format: ext || result.format || 'pdf',
    bytes: result.bytes || file.size,
    resourceType: 'raw',
  };
}

async function deleteMedia(publicId, resourceType = 'image') {
  if (!publicId || !isCloudinaryConfigured) return { result: 'skipped' };

  // Safety: only delete assets within the configured portfolio folder prefix
  const allowedPrefix = `${env.cloudinary.folder}/`;
  if (!String(publicId).startsWith(allowedPrefix)) {
    throw new AppError('Invalid media asset identifier.', 400);
  }

  const type = resourceType === 'raw' ? 'raw' : 'image';
  return cloudinary.uploader.destroy(publicId, { resource_type: type });
}

module.exports = { uploadImage, uploadResume, deleteMedia };
