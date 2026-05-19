import cloudinary from '../config/cloudinary.js';
import logger from '../config/logger.js';

export const uploadImage = async (file, folder = 'cre8ta') => {
  try {
    if (!file) {
      throw new Error('No file provided');
    }

    // Convert buffer to base64
    const b64 = Buffer.from(file.buffer).toString('base64');
    const dataURI = `data:${file.mimetype};base64,${b64}`;

    const result = await cloudinary.uploader.upload(dataURI, {
      folder,
      resource_type: 'auto',
      quality: 'auto',
      fetch_format: 'auto',
    });

    return {
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    logger.error(error, 'Image upload failed');
    return {
      success: false,
      error: error.message,
    };
  }
};

export const deleteImage = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return { success: true };
  } catch (error) {
    logger.error(error, 'Image deletion failed');
    return {
      success: false,
      error: error.message,
    };
  }
};

export const uploadVideo = async (file, folder = 'cre8ta') => {
  try {
    if (!file) {
      throw new Error('No file provided');
    }

    // For videos, we'd typically use a more robust solution
    const b64 = Buffer.from(file.buffer).toString('base64');
    const dataURI = `data:${file.mimetype};base64,${b64}`;

    const result = await cloudinary.uploader.upload(dataURI, {
      folder,
      resource_type: 'video',
      quality: 'auto',
      fetch_format: 'auto',
    });

    return {
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      duration: result.duration,
    };
  } catch (error) {
    logger.error(error, 'Video upload failed');
    return {
      success: false,
      error: error.message,
    };
  }
};
