const multer = require('multer');
const path = require('path');

// Set storage engine
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Determine storage destination based on file type
    if (file.fieldname === 'images' || file.fieldname === 'image') {
      cb(null, 'uploads/images/');
    } else if (file.fieldname === 'video') {
      cb(null, 'uploads/videos/');
    } else {
      cb(null, 'uploads/other/');
    }
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

// File filter function
const fileFilter = (req, file, cb) => {
  // Allow certain file types
  if (file.fieldname === 'images' || file.fieldname === 'image') {
    // Image file types
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  } else if (file.fieldname === 'video') {
    // Video file types
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed!'), false);
    }
  } else {
    // Allow all other file types
    cb(null, true);
  }
};

// Initialize multer upload
const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB file size limit
  },
  fileFilter
});

// Create directories for uploads
const fs = require('fs');
const directories = ['uploads/images', 'uploads/videos', 'uploads/other'];

directories.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

module.exports = upload;