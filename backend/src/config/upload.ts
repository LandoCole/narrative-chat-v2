import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE_MB || '10', 10) * 1024 * 1024;

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Extract session_id from query params or body
    // Note: req.body may not be populated yet, so check query params first
    const sessionId = req.query.session_id as string || req.body.session_id || 'default';
    const sessionDir = path.join(UPLOAD_DIR, sessionId);
    
    if (!fs.existsSync(sessionDir)) {
      fs.mkdirSync(sessionDir, { recursive: true });
    }
    
    console.log(`📁 Saving file to session directory: ${sessionDir}`);
    cb(null, sessionDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const fileId = uuidv4();
    const ext = path.extname(file.originalname);
    cb(null, `${fileId}${ext}`);
  },
});

// File filter - only allow CSV files
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
    cb(null, true);
  } else {
    cb(new Error('Only CSV files are allowed'));
  }
};

// Configure multer
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

/**
 * Clean up old uploaded files (older than 24 hours)
 */
export function cleanupOldFiles(): void {
  const now = Date.now();
  const maxAge = 24 * 60 * 60 * 1000; // 24 hours

  try {
    if (!fs.existsSync(UPLOAD_DIR)) return;

    const sessions = fs.readdirSync(UPLOAD_DIR);
    
    for (const session of sessions) {
      const sessionPath = path.join(UPLOAD_DIR, session);
      const stats = fs.statSync(sessionPath);
      
      if (now - stats.mtimeMs > maxAge) {
        fs.rmSync(sessionPath, { recursive: true, force: true });
        console.log(`🗑️  Cleaned up old session: ${session}`);
      }
    }
  } catch (error) {
    console.error('Error cleaning up old files:', error);
  }
}

// Run cleanup every hour
setInterval(cleanupOldFiles, 60 * 60 * 1000);
