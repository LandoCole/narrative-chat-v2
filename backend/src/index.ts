import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import { randomUUID } from 'crypto';
import path from 'path';
import fs from 'fs';
import * as db from './database/db.js';
import { MasterAgent } from './agents/masterAgent.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('data/uploads'));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), 'data', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${randomUUID()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    // Accept CSV files
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

// Initialize Master Agent
let masterAgent: MasterAgent | null = null;
try {
  masterAgent = new MasterAgent();
  console.log('✅ Master Agent initialized');
} catch (error) {
  console.error('⚠️  Master Agent initialization failed:', error);
  console.error('   Chat functionality will be limited');
}

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// ============================================================================
// PROJECT MANAGEMENT API
// ============================================================================

// Get all projects with their threads
app.get('/api/projects', (req: Request, res: Response) => {
  try {
    const projects = db.getAllProjects();
    
    // Fetch threads for each project
    const projectsWithThreads = projects.map(project => {
      const projectWithThreads = db.getProjectWithThreads(project.id);
      return projectWithThreads;
    });
    
    res.json({ projects: projectsWithThreads });
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to fetch projects'
    });
  }
});

// Create new project
app.post('/api/projects', (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;
    const project = db.createProject(name || 'New Project', description);
    res.json({ project });
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to create project'
    });
  }
});

// Get project by ID with threads
app.get('/api/projects/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const project = db.getProjectWithThreads(id);
    
    if (!project) {
      return res.status(404).json({
        error: true,
        message: 'Project not found'
      });
    }
    
    res.json({ project });
  } catch (error) {
    console.error('Error fetching project:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to fetch project'
    });
  }
});

// Delete project
app.delete('/api/projects/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    db.deleteProject(id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to delete project'
    });
  }
});

// Create thread in project
app.post('/api/projects/:id/threads', (req: Request, res: Response) => {
  try {
    const { id: projectId } = req.params;
    const { title } = req.body;
    
    const thread = db.createThreadInProject(projectId, title || 'New Thread');
    res.json({ thread });
  } catch (error) {
    console.error('Error creating thread:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to create thread'
    });
  }
});

// ============================================================================
// THREAD MANAGEMENT API
// ============================================================================

// Get all threads
app.get('/api/threads', (req: Request, res: Response) => {
  try {
    const threads = db.getAllThreads();
    res.json({ threads });
  } catch (error) {
    console.error('Error fetching threads:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to fetch threads'
    });
  }
});

// Create new thread
app.post('/api/threads', (req: Request, res: Response) => {
  try {
    const { title } = req.body;
    const thread = db.createThread(title || 'New Thread');
    res.json({ thread });
  } catch (error) {
    console.error('Error creating thread:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to create thread'
    });
  }
});

// Get thread by ID with messages
app.get('/api/threads/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const thread = db.getThread(id);
    
    if (!thread) {
      return res.status(404).json({
        error: true,
        message: 'Thread not found'
      });
    }
    
    const messages = db.getMessages(id);
    
    // Parse chart_result JSON strings back to objects
    const parsedMessages = messages.map(msg => ({
      ...msg,
      chart_result: msg.chart_result ? JSON.parse(msg.chart_result) : null
    }));
    
    res.json({ thread, messages: parsedMessages });
  } catch (error) {
    console.error('Error fetching thread:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to fetch thread'
    });
  }
});

// Update thread title
app.patch('/api/threads/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title } = req.body;
    
    if (!title) {
      return res.status(400).json({
        error: true,
        message: 'Title is required'
      });
    }
    
    db.updateThreadTitle(id, title);
    const thread = db.getThread(id);
    
    res.json({ thread });
  } catch (error) {
    console.error('Error updating thread:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to update thread'
    });
  }
});

// Delete thread
app.delete('/api/threads/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    db.deleteThread(id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting thread:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to delete thread'
    });
  }
});

// Send message in thread (with full chart generation pipeline)
app.post('/api/threads/:id/messages', async (req: Request, res: Response) => {
  try {
    const { id: threadId } = req.params;
    const { content, file_data, file_name } = req.body;
    
    // Verify thread exists
    const thread = db.getThread(threadId);
    if (!thread) {
      return res.status(404).json({
        error: true,
        message: 'Thread not found'
      });
    }
    
    // Create user message
    const userMessage = db.createMessage(threadId, 'user', content);
    
    // TODO: Run full chart generation pipeline here
    // For now, just return the user message
    
    res.json({
      message: userMessage,
      // chart_result: null,
      // edit_controls: null
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to send message'
    });
  }
});

// Get files for a thread
app.get('/api/threads/:id/files', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // Verify thread exists
    const thread = db.getThread(id);
    if (!thread) {
      return res.status(404).json({
        error: true,
        message: 'Thread not found'
      });
    }
    
    const files = db.getThreadFiles(id);
    
    res.json({
      files: files
    });
  } catch (error) {
    console.error('Error fetching thread files:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to fetch files'
    });
  }
});

// Get artifacts for a thread
app.get('/api/threads/:id/artifacts', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // Verify thread exists
    const thread = db.getThread(id);
    if (!thread) {
      return res.status(404).json({
        error: true,
        message: 'Thread not found'
      });
    }
    
    const artifacts = db.getThreadArtifacts(id);
    
    // Parse JSON content for each artifact
    const parsedArtifacts = artifacts.map(artifact => ({
      ...artifact,
      content: JSON.parse(artifact.content)
    }));
    
    res.json({
      artifacts: parsedArtifacts
    });
  } catch (error) {
    console.error('Error fetching artifacts:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to fetch artifacts'
    });
  }
});

// Update artifact
app.put('/api/artifacts/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    
    // Get existing artifact
    const artifact = db.getArtifact(id);
    if (!artifact) {
      return res.status(404).json({
        error: true,
        message: 'Artifact not found'
      });
    }
    
    // Update artifact content
    db.updateArtifact(id, JSON.stringify(content));
    
    res.json({
      success: true,
      message: 'Artifact updated successfully'
    });
  } catch (error) {
    console.error('Error updating artifact:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to update artifact'
    });
  }
});

// Delete artifact
app.delete('/api/artifacts/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // Verify artifact exists
    const artifact = db.getArtifact(id);
    if (!artifact) {
      return res.status(404).json({
        error: true,
        message: 'Artifact not found'
      });
    }
    
    // Delete artifact
    db.deleteArtifact(id);
    
    res.json({
      success: true,
      message: 'Artifact deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting artifact:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to delete artifact'
    });
  }
});

// ============================================================================
// SLIDE API
// ============================================================================

// Ensure slides table exists
db.db.exec(`
  CREATE TABLE IF NOT EXISTS slides (
    id TEXT PRIMARY KEY,
    thread_id TEXT NOT NULL,
    title TEXT NOT NULL,
    aspect_ratio TEXT NOT NULL,
    mode TEXT NOT NULL,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    grid TEXT NOT NULL,
    elements TEXT NOT NULL,
    filters TEXT NOT NULL,
    theme TEXT NOT NULL,
    position INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE
  )
`);

// Get slides for a thread
app.get('/api/threads/:id/slides', (req: Request, res: Response) => {
  try {
    const { id: threadId } = req.params;
    
    // Verify thread exists
    const thread = db.getThread(threadId);
    if (!thread) {
      return res.status(404).json({
        error: true,
        message: 'Thread not found'
      });
    }
    
    // Get slides from database
    const slidesStmt = db.db.prepare(`
      SELECT * FROM slides 
      WHERE thread_id = ? 
      ORDER BY position ASC
    `);
    
    const slides = slidesStmt.all(threadId).map((row: any) => ({
      ...row,
      grid: JSON.parse(row.grid),
      elements: JSON.parse(row.elements),
      filters: JSON.parse(row.filters),
      theme: JSON.parse(row.theme)
    }));
    
    res.json({ slides });
  } catch (error) {
    console.error('Error fetching slides:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to fetch slides'
    });
  }
});

// Create a new slide
app.post('/api/threads/:id/slides', (req: Request, res: Response) => {
  try {
    const { id: threadId } = req.params;
    const { title, aspect_ratio, mode, grid } = req.body;
    
    // Verify thread exists
    const thread = db.getThread(threadId);
    if (!thread) {
      return res.status(404).json({
        error: true,
        message: 'Thread not found'
      });
    }
    
    const slideId = `slide_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();
    
    // Calculate dimensions
    const aspectRatio = aspect_ratio || '16:9';
    const baseWidth = 1920;
    let width = baseWidth;
    let height = Math.round(baseWidth * 9 / 16);
    
    if (aspectRatio === '4:3') height = Math.round(baseWidth * 3 / 4);
    else if (aspectRatio === '3:4') { width = Math.round(baseWidth * 3 / 4); height = baseWidth; }
    else if (aspectRatio === '1:1') height = baseWidth;
    
    const defaultGrid = grid || { enabled: true, columns: 12, rows: 9, gap: 16, snap: true };
    const defaultTheme = { name: 'default', background: '#ffffff', foreground: '#000000' };
    
    // Get next position
    const posStmt = db.db.prepare(`
      SELECT COALESCE(MAX(position), -1) + 1 as next_position
      FROM slides WHERE thread_id = ?
    `);
    const { next_position } = posStmt.get(threadId) as { next_position: number };
    
    // Ensure slides table exists
    db.db.exec(`
      CREATE TABLE IF NOT EXISTS slides (
        id TEXT PRIMARY KEY,
        thread_id TEXT NOT NULL,
        title TEXT NOT NULL,
        aspect_ratio TEXT NOT NULL,
        mode TEXT NOT NULL,
        width INTEGER NOT NULL,
        height INTEGER NOT NULL,
        grid TEXT NOT NULL,
        elements TEXT NOT NULL,
        filters TEXT NOT NULL,
        theme TEXT NOT NULL,
        position INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE
      )
    `);
    
    const insertStmt = db.db.prepare(`
      INSERT INTO slides (id, thread_id, title, aspect_ratio, mode, width, height, grid, elements, filters, theme, position, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    insertStmt.run(
      slideId,
      threadId,
      title || 'Untitled Slide',
      aspectRatio,
      mode || 'presentation',
      width,
      height,
      JSON.stringify(defaultGrid),
      JSON.stringify([]),
      JSON.stringify([]),
      JSON.stringify(defaultTheme),
      next_position,
      now,
      now
    );
    
    res.json({
      slide: {
        id: slideId,
        thread_id: threadId,
        title: title || 'Untitled Slide',
        aspect_ratio: aspectRatio,
        mode: mode || 'presentation',
        width,
        height,
        grid: defaultGrid,
        elements: [],
        filters: [],
        theme: defaultTheme,
        position: next_position,
        created_at: now,
        updated_at: now
      }
    });
  } catch (error) {
    console.error('Error creating slide:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to create slide'
    });
  }
});

// Get a specific slide
app.get('/api/slides/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const stmt = db.db.prepare('SELECT * FROM slides WHERE id = ?');
    const row = stmt.get(id) as any;
    
    if (!row) {
      return res.status(404).json({
        error: true,
        message: 'Slide not found'
      });
    }
    
    const slide = {
      ...row,
      grid: JSON.parse(row.grid),
      elements: JSON.parse(row.elements),
      filters: JSON.parse(row.filters),
      theme: JSON.parse(row.theme)
    };
    
    res.json({ slide });
  } catch (error) {
    console.error('Error fetching slide:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to fetch slide'
    });
  }
});

// Update a slide
app.put('/api/slides/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, elements, filters, theme, grid } = req.body;
    
    // Verify slide exists
    const checkStmt = db.db.prepare('SELECT id FROM slides WHERE id = ?');
    const existing = checkStmt.get(id);
    
    if (!existing) {
      return res.status(404).json({
        error: true,
        message: 'Slide not found'
      });
    }
    
    const now = new Date().toISOString();
    
    // Build update query dynamically
    const updates: string[] = ['updated_at = ?'];
    const values: any[] = [now];
    
    if (title !== undefined) {
      updates.push('title = ?');
      values.push(title);
    }
    if (elements !== undefined) {
      updates.push('elements = ?');
      values.push(JSON.stringify(elements));
    }
    if (filters !== undefined) {
      updates.push('filters = ?');
      values.push(JSON.stringify(filters));
    }
    if (theme !== undefined) {
      updates.push('theme = ?');
      values.push(JSON.stringify(theme));
    }
    if (grid !== undefined) {
      updates.push('grid = ?');
      values.push(JSON.stringify(grid));
    }
    
    values.push(id);
    
    const updateStmt = db.db.prepare(`
      UPDATE slides SET ${updates.join(', ')} WHERE id = ?
    `);
    updateStmt.run(...values);
    
    // Fetch updated slide
    const stmt = db.db.prepare('SELECT * FROM slides WHERE id = ?');
    const row = stmt.get(id) as any;
    
    const slide = {
      ...row,
      grid: JSON.parse(row.grid),
      elements: JSON.parse(row.elements),
      filters: JSON.parse(row.filters),
      theme: JSON.parse(row.theme)
    };
    
    res.json({ slide });
  } catch (error) {
    console.error('Error updating slide:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to update slide'
    });
  }
});

// Delete a slide
app.delete('/api/slides/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const stmt = db.db.prepare('DELETE FROM slides WHERE id = ?');
    stmt.run(id);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting slide:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to delete slide'
    });
  }
});

// ============================================================================
// DESIGN API (Templates & Styles)
// ============================================================================

// Ensure design table exists
db.db.exec(`
  CREATE TABLE IF NOT EXISTS thread_design (
    thread_id TEXT PRIMARY KEY,
    templates TEXT NOT NULL,
    styles TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE
  )
`);

// Get design data for a thread (templates and styles)
app.get('/api/threads/:id/design', (req: Request, res: Response) => {
  try {
    const { id: threadId } = req.params;
    
    // Verify thread exists
    const thread = db.getThread(threadId);
    if (!thread) {
      return res.status(404).json({
        error: true,
        message: 'Thread not found'
      });
    }
    
    // Get design data from database
    const stmt = db.db.prepare('SELECT * FROM thread_design WHERE thread_id = ?');
    const row = stmt.get(threadId) as any;
    
    if (row) {
      res.json({
        templates: JSON.parse(row.templates),
        styles: JSON.parse(row.styles),
        updated_at: row.updated_at
      });
    } else {
      // Return empty - frontend will use defaults
      res.json({
        templates: [],
        styles: null
      });
    }
  } catch (error) {
    console.error('Error fetching design data:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to fetch design data'
    });
  }
});

// Save/update design data for a thread
app.put('/api/threads/:id/design', (req: Request, res: Response) => {
  try {
    const { id: threadId } = req.params;
    const { templates, styles } = req.body;
    
    // Verify thread exists
    const thread = db.getThread(threadId);
    if (!thread) {
      return res.status(404).json({
        error: true,
        message: 'Thread not found'
      });
    }
    
    const now = new Date().toISOString();
    
    // Upsert design data
    const stmt = db.db.prepare(`
      INSERT INTO thread_design (thread_id, templates, styles, updated_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(thread_id) DO UPDATE SET
        templates = excluded.templates,
        styles = excluded.styles,
        updated_at = excluded.updated_at
    `);
    
    stmt.run(
      threadId,
      JSON.stringify(templates || []),
      JSON.stringify(styles || {}),
      now
    );
    
    res.json({
      success: true,
      updated_at: now
    });
  } catch (error) {
    console.error('Error saving design data:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to save design data'
    });
  }
});

// ============================================================================
// CHAT API
// ============================================================================

// Upload file
app.post('/api/files/upload', upload.single('file'), async (req: Request, res: Response) => {
  try {
    console.log(' File upload request received');
    console.log('  File:', req.file);
    console.log('  Body:', req.body);
    
    if (!req.file) {
      console.error('❌ No file in request');
      return res.status(400).json({
        error: true,
        message: 'No file uploaded'
      });
    }

    const { thread_id } = req.body;
    
    if (!thread_id) {
      console.error('❌ No thread_id provided');
      return res.status(400).json({
        error: true,
        message: 'thread_id is required'
      });
    }

    const fileId = req.file.filename.split('-')[0]; // Extract UUID
    const filePath = req.file.path;
    
    console.log('✅ File uploaded successfully:');
    console.log('  ID:', fileId);
    console.log('  Original name:', req.file.originalname);
    console.log('  Path:', filePath);
    console.log('  Size:', req.file.size, 'bytes');
    console.log('  Thread ID:', thread_id);
    
    // Save file metadata to database
    db.saveFile(
      thread_id,
      fileId,
      req.file.originalname,
      filePath,
      req.file.mimetype,
      req.file.size
    );
    
    console.log('💾 File metadata saved to database');
    
    res.json({
      file: {
        id: fileId,
        filename: req.file.originalname,
        path: filePath,
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });
  } catch (error) {
    console.error('❌ Error uploading file:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to upload file'
    });
  }
});

// ============================================================================
// CHAT API (Master Agent)
// ============================================================================

// Chat with master agent
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { thread_id, message, file_ids } = req.body;
    
    if (!thread_id || !message) {
      return res.status(400).json({
        error: true,
        message: 'thread_id and message are required'
      });
    }
    
    if (!masterAgent) {
      return res.status(503).json({
        error: true,
        message: 'Master agent not initialized. Check ANTHROPIC_API_KEY.'
      });
    }
    
    // Verify thread exists
    const thread = db.getThread(thread_id);
    if (!thread) {
      return res.status(404).json({
        error: true,
        message: 'Thread not found'
      });
    }
    
    // Get conversation history
    const messages = db.getMessages(thread_id);
    const history = messages.map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content
    }));
    
    // Build file map with actual file paths
    // Load all files from this thread (persistent across messages)
    const threadFiles = db.getThreadFiles(thread_id);
    const fileMap = new Map<string, string>();
    
    for (const file of threadFiles) {
      fileMap.set(file.id, file.filepath);
    }
    
    console.log(`📁 Loaded ${threadFiles.length} file(s) from thread:`, 
      threadFiles.map(f => `${f.id} (${f.filename})`));
    
    // Also add any newly uploaded files from this request
    if (file_ids && file_ids.length > 0) {
      console.log('📁 Processing new file IDs:', file_ids);
      for (const fileId of file_ids) {
        if (!fileMap.has(fileId)) {
          // Find the file in uploads directory
          const uploadDir = path.join(process.cwd(), 'data', 'uploads');
          const files = fs.readdirSync(uploadDir);
          const matchingFile = files.find(f => f.startsWith(fileId));
          if (matchingFile) {
            const fullPath = path.join(uploadDir, matchingFile);
            fileMap.set(fileId, fullPath);
            console.log(`  ✅ Found new file: ${fileId} -> ${fullPath}`);
          } else {
            console.log(`  ❌ File not found: ${fileId}`);
          }
        }
      }
    }
    
    console.log('📂 Total file map:', Array.from(fileMap.entries()));
    
    // Build context
    const context = {
      thread_id,
      history,
      artifacts: [],
      files: fileMap
    };
    
    // Call master agent
    console.log(`\n💬 Chat request for thread ${thread_id}`);
    const response = await masterAgent.chat(message, context);
    
    // Save user message
    db.createMessage(thread_id, 'user', message);
    
    // Save assistant message
    const assistantMessage = db.createMessage(
      thread_id,
      'assistant',
      response.message,
      null // chart_result for backward compatibility
    );
    
    // TODO: Save artifacts to database
    // TODO: Update message with thinking and tool_calls
    
    res.json({
      message: response.message,
      thinking: response.thinking,
      tool_calls: response.tool_calls,
      artifacts: response.artifacts,
      done: response.done
    });
    
  } catch (error) {
    console.error('Error in chat:', error);
    res.status(500).json({
      error: true,
      message: error instanceof Error ? error.message : 'Failed to process chat'
    });
  }
});

// ============================================================================
// DATA TABLES API
// ============================================================================

// Configure multer for data file uploads (CSV, Excel, JSON)
const dataUpload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit for data files
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/json'
    ];
    const allowedExtensions = ['.csv', '.xlsx', '.xls', '.json'];
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV, Excel, and JSON files are allowed'));
    }
  }
});

// Get all tables for a thread
app.get('/api/threads/:threadId/tables', (req: Request, res: Response) => {
  try {
    const { threadId } = req.params;
    const tables = db.db.prepare(`
      SELECT * FROM data_tables WHERE thread_id = ? ORDER BY created_at DESC
    `).all(threadId);
    
    // Parse columns JSON for each table
    const parsedTables = tables.map((table: any) => ({
      ...table,
      columns: JSON.parse(table.columns || '[]')
    }));
    
    res.json({ tables: parsedTables });
  } catch (error) {
    console.error('Error fetching tables:', error);
    res.status(500).json({ error: 'Failed to fetch tables' });
  }
});

// Get a single table
app.get('/api/tables/:tableId', (req: Request, res: Response) => {
  try {
    const { tableId } = req.params;
    const table = db.db.prepare(`
      SELECT * FROM data_tables WHERE id = ?
    `).get(tableId) as any;
    
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }
    
    res.json({
      ...table,
      columns: JSON.parse(table.columns || '[]')
    });
  } catch (error) {
    console.error('Error fetching table:', error);
    res.status(500).json({ error: 'Failed to fetch table' });
  }
});

// Get rows for a table with pagination
app.get('/api/tables/:tableId/rows', (req: Request, res: Response) => {
  try {
    const { tableId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 50;
    const sortBy = req.query.sortBy as string;
    const sortDir = req.query.sortDir as string || 'asc';
    const search = req.query.search as string;
    
    const offset = (page - 1) * pageSize;
    
    // Get total count
    const countResult = db.db.prepare(`
      SELECT COUNT(*) as count FROM data_rows WHERE table_id = ?
    `).get(tableId) as any;
    
    // Get rows
    let rows = db.db.prepare(`
      SELECT * FROM data_rows WHERE table_id = ? ORDER BY row_index ASC LIMIT ? OFFSET ?
    `).all(tableId, pageSize, offset) as any[];
    
    // Parse data JSON and add _id
    rows = rows.map((row: any) => ({
      _id: row.id,
      ...JSON.parse(row.data || '{}')
    }));
    
    // Apply search filter if provided
    if (search) {
      const searchLower = search.toLowerCase();
      rows = rows.filter((row: any) => 
        Object.values(row).some(val => 
          String(val).toLowerCase().includes(searchLower)
        )
      );
    }
    
    // Apply sorting if provided
    if (sortBy) {
      rows.sort((a: any, b: any) => {
        const aVal = a[sortBy];
        const bVal = b[sortBy];
        if (aVal === bVal) return 0;
        const comparison = aVal < bVal ? -1 : 1;
        return sortDir === 'desc' ? -comparison : comparison;
      });
    }
    
    res.json({
      rows,
      total: countResult.count,
      page,
      pageSize
    });
  } catch (error) {
    console.error('Error fetching rows:', error);
    res.status(500).json({ error: 'Failed to fetch rows' });
  }
});

// Update a table
app.put('/api/tables/:tableId', (req: Request, res: Response) => {
  try {
    const { tableId } = req.params;
    const { name, description, columns } = req.body;
    
    const updates: string[] = [];
    const values: any[] = [];
    
    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (columns !== undefined) {
      updates.push('columns = ?');
      values.push(JSON.stringify(columns));
    }
    
    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(tableId);
    
    db.db.prepare(`
      UPDATE data_tables SET ${updates.join(', ')} WHERE id = ?
    `).run(...values);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating table:', error);
    res.status(500).json({ error: 'Failed to update table' });
  }
});

// Delete a table
app.delete('/api/tables/:tableId', (req: Request, res: Response) => {
  try {
    const { tableId } = req.params;
    
    // Delete rows first (cascade should handle this, but being explicit)
    db.db.prepare('DELETE FROM data_rows WHERE table_id = ?').run(tableId);
    db.db.prepare('DELETE FROM data_tables WHERE id = ?').run(tableId);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting table:', error);
    res.status(500).json({ error: 'Failed to delete table' });
  }
});

// Update a row
app.put('/api/tables/:tableId/rows/:rowId', (req: Request, res: Response) => {
  try {
    const { tableId, rowId } = req.params;
    const updates = req.body;
    
    // Get existing row
    const row = db.db.prepare(`
      SELECT * FROM data_rows WHERE id = ? AND table_id = ?
    `).get(rowId, tableId) as any;
    
    if (!row) {
      return res.status(404).json({ error: 'Row not found' });
    }
    
    // Merge updates with existing data
    const existingData = JSON.parse(row.data || '{}');
    const newData = { ...existingData, ...updates };
    
    db.db.prepare(`
      UPDATE data_rows SET data = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(JSON.stringify(newData), rowId);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating row:', error);
    res.status(500).json({ error: 'Failed to update row' });
  }
});

// Delete a row
app.delete('/api/tables/:tableId/rows/:rowId', (req: Request, res: Response) => {
  try {
    const { tableId, rowId } = req.params;
    
    db.db.prepare(`
      DELETE FROM data_rows WHERE id = ? AND table_id = ?
    `).run(rowId, tableId);
    
    // Update row count
    db.db.prepare(`
      UPDATE data_tables SET row_count = row_count - 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(tableId);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting row:', error);
    res.status(500).json({ error: 'Failed to delete row' });
  }
});

// Rename a column
app.put('/api/tables/:tableId/columns/:columnName/rename', (req: Request, res: Response) => {
  try {
    const { tableId, columnName } = req.params;
    const { newName } = req.body;
    
    // Get table
    const table = db.db.prepare(`
      SELECT * FROM data_tables WHERE id = ?
    `).get(tableId) as any;
    
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }
    
    // Update column definition
    const columns = JSON.parse(table.columns || '[]');
    const columnIndex = columns.findIndex((c: any) => c.name === columnName);
    if (columnIndex >= 0) {
      columns[columnIndex].name = newName;
    }
    
    db.db.prepare(`
      UPDATE data_tables SET columns = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(JSON.stringify(columns), tableId);
    
    // Update all rows to rename the column
    const rows = db.db.prepare(`
      SELECT * FROM data_rows WHERE table_id = ?
    `).all(tableId) as any[];
    
    for (const row of rows) {
      const data = JSON.parse(row.data || '{}');
      if (columnName in data) {
        data[newName] = data[columnName];
        delete data[columnName];
        db.db.prepare(`
          UPDATE data_rows SET data = ? WHERE id = ?
        `).run(JSON.stringify(data), row.id);
      }
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error renaming column:', error);
    res.status(500).json({ error: 'Failed to rename column' });
  }
});

// Delete a column
app.delete('/api/tables/:tableId/columns/:columnName', (req: Request, res: Response) => {
  try {
    const { tableId, columnName } = req.params;
    
    // Get table
    const table = db.db.prepare(`
      SELECT * FROM data_tables WHERE id = ?
    `).get(tableId) as any;
    
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }
    
    // Remove column from definition
    const columns = JSON.parse(table.columns || '[]');
    const newColumns = columns.filter((c: any) => c.name !== columnName);
    
    db.db.prepare(`
      UPDATE data_tables SET columns = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(JSON.stringify(newColumns), tableId);
    
    // Remove column from all rows
    const rows = db.db.prepare(`
      SELECT * FROM data_rows WHERE table_id = ?
    `).all(tableId) as any[];
    
    for (const row of rows) {
      const data = JSON.parse(row.data || '{}');
      delete data[columnName];
      db.db.prepare(`
        UPDATE data_rows SET data = ? WHERE id = ?
      `).run(JSON.stringify(data), row.id);
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting column:', error);
    res.status(500).json({ error: 'Failed to delete column' });
  }
});

// Remove duplicates from a table
app.post('/api/tables/:tableId/remove-duplicates', (req: Request, res: Response) => {
  try {
    const { tableId } = req.params;
    
    // Get all rows
    const rows = db.db.prepare(`
      SELECT * FROM data_rows WHERE table_id = ? ORDER BY row_index ASC
    `).all(tableId) as any[];
    
    const seen = new Set<string>();
    const duplicateIds: string[] = [];
    
    for (const row of rows) {
      const dataStr = row.data;
      if (seen.has(dataStr)) {
        duplicateIds.push(row.id);
      } else {
        seen.add(dataStr);
      }
    }
    
    // Delete duplicates
    if (duplicateIds.length > 0) {
      const placeholders = duplicateIds.map(() => '?').join(',');
      db.db.prepare(`
        DELETE FROM data_rows WHERE id IN (${placeholders})
      `).run(...duplicateIds);
      
      // Update row count
      db.db.prepare(`
        UPDATE data_tables SET row_count = row_count - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
      `).run(duplicateIds.length, tableId);
    }
    
    res.json({ success: true, removed: duplicateIds.length });
  } catch (error) {
    console.error('Error removing duplicates:', error);
    res.status(500).json({ error: 'Failed to remove duplicates' });
  }
});

// ============================================================================
// TABLE RELATIONSHIPS API
// ============================================================================

// Get relationships for a thread
app.get('/api/threads/:threadId/relationships', (req: Request, res: Response) => {
  try {
    const { threadId } = req.params;
    const relationships = db.db.prepare(`
      SELECT * FROM table_relationships WHERE thread_id = ? ORDER BY created_at DESC
    `).all(threadId);
    
    res.json({ relationships });
  } catch (error) {
    console.error('Error fetching relationships:', error);
    res.status(500).json({ error: 'Failed to fetch relationships' });
  }
});

// Create a relationship
app.post('/api/threads/:threadId/relationships', (req: Request, res: Response) => {
  try {
    const { threadId } = req.params;
    const { from_table, from_column, to_table, to_column, relationship_type } = req.body;
    
    const id = randomUUID();
    
    db.db.prepare(`
      INSERT INTO table_relationships (id, thread_id, from_table, from_column, to_table, to_column, relationship_type)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, threadId, from_table, from_column, to_table, to_column, relationship_type);
    
    res.json({ id, success: true });
  } catch (error) {
    console.error('Error creating relationship:', error);
    res.status(500).json({ error: 'Failed to create relationship' });
  }
});

// Delete a relationship
app.delete('/api/relationships/:relationshipId', (req: Request, res: Response) => {
  try {
    const { relationshipId } = req.params;
    
    db.db.prepare(`
      DELETE FROM table_relationships WHERE id = ?
    `).run(relationshipId);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting relationship:', error);
    res.status(500).json({ error: 'Failed to delete relationship' });
  }
});

// ============================================================================
// DATA IMPORT API
// ============================================================================

// Preview uploaded file
app.post('/api/data/preview', dataUpload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const filePath = req.file.path;
    const fileName = req.file.originalname;
    const ext = path.extname(fileName).toLowerCase();
    
    let sheets: any[] = [];
    
    if (ext === '.csv') {
      // Parse CSV
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n').filter(line => line.trim());
      
      if (lines.length > 0) {
        const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
        const sampleRows = lines.slice(1, 6).map(line => 
          line.split(',').map(cell => cell.trim().replace(/^"|"$/g, ''))
        );
        
        // Infer types from sample data
        const suggestedTypes: { [key: string]: string } = {};
        headers.forEach((header, i) => {
          const sampleValues = sampleRows.map(row => row[i]).filter(v => v);
          suggestedTypes[header] = inferColumnType(sampleValues);
        });
        
        sheets.push({
          name: path.basename(fileName, ext),
          columns: headers,
          sampleRows,
          rowCount: lines.length - 1,
          suggestedTypes,
          promoteHeaders: true
        });
      }
    } else if (ext === '.json') {
      // Parse JSON
      const content = fs.readFileSync(filePath, 'utf-8');
      const data = JSON.parse(content);
      
      if (Array.isArray(data) && data.length > 0) {
        const headers = Object.keys(data[0]);
        const sampleRows = data.slice(0, 5).map(row => headers.map(h => row[h]));
        
        const suggestedTypes: { [key: string]: string } = {};
        headers.forEach(header => {
          const sampleValues = data.slice(0, 10).map(row => row[header]).filter(v => v !== null && v !== undefined);
          suggestedTypes[header] = inferColumnType(sampleValues);
        });
        
        sheets.push({
          name: path.basename(fileName, ext),
          columns: headers,
          sampleRows,
          rowCount: data.length,
          suggestedTypes,
          promoteHeaders: true
        });
      }
    }
    // TODO: Add Excel parsing with xlsx library
    
    res.json({
      fileName,
      fileSize: req.file.size,
      sheets
    });
  } catch (error) {
    console.error('Error previewing file:', error);
    res.status(500).json({ error: 'Failed to preview file' });
  }
});

// Import data from file
app.post('/api/data/import', dataUpload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const { threadId, config } = req.body;
    const filePath = req.file.path;
    const fileName = req.file.originalname;
    const ext = path.extname(fileName).toLowerCase();
    
    const parsedConfig = config ? JSON.parse(config) : { sheets: [] };
    const createdTables: string[] = [];
    
    if (ext === '.csv') {
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n').filter(line => line.trim());
      
      if (lines.length > 0) {
        const sheetConfig = parsedConfig.sheets?.[0] || {};
        const tableName = sheetConfig.name || path.basename(fileName, ext);
        const promoteHeaders = sheetConfig.promoteHeaders !== false;
        
        let headers: string[];
        let dataLines: string[];
        
        if (promoteHeaders) {
          headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
          dataLines = lines.slice(1);
        } else {
          headers = lines[0].split(',').map((_, i) => `Column${i + 1}`);
          dataLines = lines;
        }
        
        // Create column definitions
        const columnTypes = sheetConfig.columnTypes || {};
        const columns = headers.map(name => ({
          name,
          type: columnTypes[name] || 'string',
          nullable: true
        }));
        
        // Create table
        const tableId = randomUUID();
        db.db.prepare(`
          INSERT INTO data_tables (id, thread_id, name, columns, row_count)
          VALUES (?, ?, ?, ?, ?)
        `).run(tableId, threadId, tableName, JSON.stringify(columns), dataLines.length);
        
        // Insert rows
        const insertRow = db.db.prepare(`
          INSERT INTO data_rows (id, table_id, data, row_index)
          VALUES (?, ?, ?, ?)
        `);
        
        dataLines.forEach((line, index) => {
          const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
          const rowData: { [key: string]: any } = {};
          headers.forEach((header, i) => {
            rowData[header] = parseValue(values[i], columnTypes[header] || 'string');
          });
          insertRow.run(randomUUID(), tableId, JSON.stringify(rowData), index);
        });
        
        createdTables.push(tableId);
      }
    } else if (ext === '.json') {
      const content = fs.readFileSync(filePath, 'utf-8');
      const data = JSON.parse(content);
      
      if (Array.isArray(data) && data.length > 0) {
        const sheetConfig = parsedConfig.sheets?.[0] || {};
        const tableName = sheetConfig.name || path.basename(fileName, ext);
        const headers = Object.keys(data[0]);
        
        const columnTypes = sheetConfig.columnTypes || {};
        const columns = headers.map(name => ({
          name,
          type: columnTypes[name] || inferColumnType(data.slice(0, 10).map(row => row[name])),
          nullable: true
        }));
        
        // Create table
        const tableId = randomUUID();
        db.db.prepare(`
          INSERT INTO data_tables (id, thread_id, name, columns, row_count)
          VALUES (?, ?, ?, ?, ?)
        `).run(tableId, threadId, tableName, JSON.stringify(columns), data.length);
        
        // Insert rows
        const insertRow = db.db.prepare(`
          INSERT INTO data_rows (id, table_id, data, row_index)
          VALUES (?, ?, ?, ?)
        `);
        
        data.forEach((row, index) => {
          insertRow.run(randomUUID(), tableId, JSON.stringify(row), index);
        });
        
        createdTables.push(tableId);
      }
    }
    
    res.json({ success: true, tables: createdTables });
  } catch (error) {
    console.error('Error importing data:', error);
    res.status(500).json({ error: 'Failed to import data' });
  }
});

// Helper function to infer column type from sample values
function inferColumnType(values: any[]): string {
  if (values.length === 0) return 'string';
  
  const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== '');
  if (nonNullValues.length === 0) return 'string';
  
  // Check if all values are numbers
  if (nonNullValues.every(v => !isNaN(Number(v)))) {
    return 'number';
  }
  
  // Check if all values are booleans
  if (nonNullValues.every(v => ['true', 'false', '1', '0', true, false].includes(v))) {
    return 'boolean';
  }
  
  // Check if all values are dates
  if (nonNullValues.every(v => !isNaN(Date.parse(String(v))))) {
    return 'date';
  }
  
  return 'string';
}

// Helper function to parse value based on type
function parseValue(value: string, type: string): any {
  if (value === '' || value === null || value === undefined) return null;
  
  switch (type) {
    case 'number':
      const num = Number(value);
      return isNaN(num) ? null : num;
    case 'boolean':
      return value === 'true' || value === '1';
    case 'date':
    case 'datetime':
      return value; // Keep as string for now
    default:
      return value;
  }
}

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Narrative AI Backend Server running on port ${PORT}`);
  console.log(`✅ Master Agent initialized`);
  console.log(`✅ Project & Thread Management ready`);
  console.log(`✅ File Upload & Chat API ready`);
  console.log(`✅ Data Tables API ready`);
  console.log(`\n📡 API Endpoints:`);
  console.log(`   - GET  /health`);
  console.log(`   - GET  /api/projects`);
  console.log(`   - POST /api/projects`);
  console.log(`   - POST /api/files/upload`);
  console.log(`   - POST /api/chat`);
  console.log(`   - GET  /api/threads/:id/tables`);
  console.log(`   - POST /api/data/import`);
  console.log(`\n🎉 Server ready!`);
});
