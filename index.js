import multer from "multer";
import path from "path";
import fs from "fs";

/**
 * Configure a Multer instance with enhanced options.
 * @param {Object} options - Configuration options.
 * @param {string} [options.destination='uploads'] - Directory to save files.
 * @param {number} [options.fileLimit] - Max number of files allowed (optional).
 * @param {number} [options.sizeLimitMB=5] - Max file size in megabytes.
 * @param {string[]} [options.allowedTypes] - Allowed file extensions or mimetypes (default: images).
 * @param {string} [options.filenameParam='timestamp'] - Naming strategy: 'timestamp', 'original', or 'random'.
 * @returns {import('multer').Multer} Configured multer instance.
 */
export const enhancedMulter = ({
  destination = "uploads",
  fileLimit,
  sizeLimitMB = 5,
  allowedTypes,
  filenameParam = "timestamp",
} = {}) => {
  // Ensure uploads directory exists
  if (!fs.existsSync(destination)) {
    fs.mkdirSync(destination, { recursive: true });
  }

  // Configure storage
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, destination);
    },
    filename: (req, file, cb) => {
      let filename;
      const ext = path.extname(file.originalname);
      const name = path.basename(file.originalname, ext);

      if (filenameParam === "original") {
        filename = file.originalname;
      } else if (filenameParam === "random") {
        const uniqueSuffix =
          Date.now() + "-" + Math.round(Math.random() * 1e9);
        filename = `file-${uniqueSuffix}${ext}`;
      } else {
        // Default to timestamp
        const uniqueSuffix =
          Date.now() + "-" + Math.round(Math.random() * 1e9);
        filename = `${file.fieldname}-${uniqueSuffix}${ext}`;
      }
      cb(null, filename);
    },
  });

  // File filter
  const fileFilter = (req, file, cb) => {
    // Default allowed types: images
    const defaultAllowedPattern = /jpeg|jpg|png|gif|webp/;
    let isAllowed = false;

    if (allowedTypes && Array.isArray(allowedTypes) && allowedTypes.length > 0) {
      // Check manually provided types
      const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
      // We check if the extension is in the allowed list OR if the mimetype includes one of the allowed types
      isAllowed = allowedTypes.some(type =>
        ext === type.toLowerCase() || file.mimetype.includes(type)
      );
    } else {
      // Use default regex
      const extname = defaultAllowedPattern.test(
        path.extname(file.originalname).toLowerCase()
      );
      const mimetype = defaultAllowedPattern.test(file.mimetype);
      isAllowed = extname && mimetype;
    }

    if (isAllowed) {
      cb(null, true);
    } else {
      const allowedMessage = allowedTypes ? allowedTypes.join(', ') : 'images (jpeg, jpg, png, gif, webp)';
      cb(new Error(`File type not allowed. Allowed: ${allowedMessage}`));
    }
  };

  // Configure limits
  const limits = {
    fileSize: sizeLimitMB * 1024 * 1024,
  };
  if (fileLimit) {
    limits.files = fileLimit;
  }

  // Create multer instance
  return multer({
    storage: storage,
    limits: limits,
    fileFilter: fileFilter,
  });
};

export default enhancedMulter;
