import { Router, Request, Response } from 'express';
import { upload } from '../config/upload.js';
import { inspectFile, validateCsvFile } from '../tools/fileInspector.js';
import path from 'path';

const router = Router();

/**
 * POST /upload
 * Upload a CSV file and return metadata
 */
router.post('/', upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: true,
        error_type: 'validation_error',
        message: 'No file uploaded',
      });
    }

    const sessionId = req.body.session_id || 'default';
    const file = req.file;

    console.log(`📤 File uploaded: ${file.originalname}`);
    console.log(`   Session: ${sessionId}`);
    console.log(`   Size: ${(file.size / 1024).toFixed(2)} KB`);

    // Validate file
    try {
      validateCsvFile(file.path, file.size);
    } catch (error) {
      return res.status(400).json({
        error: true,
        error_type: 'validation_error',
        message: error instanceof Error ? error.message : 'File validation failed',
      });
    }

    // Extract file ID from filename
    const fileId = path.basename(file.filename, path.extname(file.filename));

    // Inspect file to get metadata
    const metadata = await inspectFile(fileId, file.path);

    console.log(`   ✅ File inspected: ${metadata.row_count} rows, ${metadata.column_names.length} columns`);

    // Return file metadata
    return res.json({
      file_id: fileId,
      original_name: file.originalname,
      file_path: file.path,
      size: file.size,
      mime_type: file.mimetype,
      uploaded_at: new Date().toISOString(),
      metadata: {
        row_count: metadata.row_count,
        column_names: metadata.column_names,
        column_types: metadata.column_types,
        sample_rows: metadata.sample_rows.slice(0, 3), // Only return first 3 rows
      },
    });
  } catch (error) {
    console.error('❌ Error in /upload:', error);
    
    return res.status(500).json({
      error: true,
      error_type: 'internal_error',
      message: error instanceof Error ? error.message : 'File upload failed',
    });
  }
});

export default router;
