import multer from 'multer';
import path from 'path';
import commonConstants from '../constants/common-constants.js';

const {
  FILE: { FILE_SIZE, FILES_KEY, FILE_TYPES, MAX_FILES },
  ERROR_MESSAGES: { FILE_TYPE_NOT_ALLOW }
} = commonConstants;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: FILE_SIZE },
  fileFilter: (req, file, cb) => {
    const filetypes = FILE_TYPES;
    const extname = filetypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = filetypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    } else {
      return cb(new Error(FILE_TYPE_NOT_ALLOW));
    }
  }
});

export const uploadMultipleFiles = upload.array(FILES_KEY, MAX_FILES);
export default uploadMultipleFiles;
