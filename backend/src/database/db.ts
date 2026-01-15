import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize database
const dbPath = join(__dirname, '../../data/threads.db');
export const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize schema
const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf-8');
db.exec(schema);

console.log('✅ Database initialized');

// ============================================================================
// TYPES
// ============================================================================

export interface Thread {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  thread_id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  chart_result: string | null; // JSON string
}

export interface ThreadWithStats extends Thread {
  message_count: number;
  last_message: string | null;
  last_chart_type: string | null;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Artifact {
  id: string;
  thread_id: string;
  type: 'chart' | 'table' | 'insight' | 'code';
  title: string;
  content: string; // JSON string
  position: number;
  created_at: string;
  created_by_message_id: string | null;
}

export interface File {
  id: string;
  thread_id: string;
  filename: string;
  filepath: string;
  mime_type: string;
  size: number;
  created_at: string;
}

// ============================================================================
// THREAD OPERATIONS
// ============================================================================

export function createThread(title: string = 'New Thread'): Thread {
  const id = randomUUID();
  const now = new Date().toISOString();
  
  const stmt = db.prepare(`
    INSERT INTO threads (id, title, created_at, updated_at)
    VALUES (?, ?, ?, ?)
  `);
  
  stmt.run(id, title, now, now);
  
  return {
    id,
    title,
    created_at: now,
    updated_at: now,
  };
}

export function getThread(id: string): Thread | null {
  const stmt = db.prepare('SELECT * FROM threads WHERE id = ?');
  return stmt.get(id) as Thread | null;
}

export function getAllThreads(): ThreadWithStats[] {
  const stmt = db.prepare(`
    SELECT 
      t.*,
      COUNT(m.id) as message_count,
      MAX(m.content) as last_message,
      (
        SELECT json_extract(chart_result, '$.metadata.chart_type')
        FROM messages
        WHERE thread_id = t.id AND chart_result IS NOT NULL
        ORDER BY timestamp DESC
        LIMIT 1
      ) as last_chart_type
    FROM threads t
    LEFT JOIN messages m ON t.id = m.thread_id
    GROUP BY t.id
    ORDER BY t.updated_at DESC
  `);
  
  return stmt.all() as ThreadWithStats[];
}

export function updateThreadTimestamp(threadId: string): void {
  const stmt = db.prepare(`
    UPDATE threads 
    SET updated_at = ? 
    WHERE id = ?
  `);
  
  stmt.run(new Date().toISOString(), threadId);
}

export function updateThreadTitle(threadId: string, title: string): void {
  const stmt = db.prepare(`
    UPDATE threads 
    SET title = ?, updated_at = ? 
    WHERE id = ?
  `);
  
  stmt.run(title, new Date().toISOString(), threadId);
}

export function deleteThread(id: string): void {
  const stmt = db.prepare('DELETE FROM threads WHERE id = ?');
  stmt.run(id);
}

// ============================================================================
// MESSAGE OPERATIONS
// ============================================================================

export function createMessage(
  threadId: string,
  role: 'user' | 'assistant',
  content: string,
  chartResult?: any
): Message {
  const id = randomUUID();
  const now = new Date().toISOString();
  
  const stmt = db.prepare(`
    INSERT INTO messages (id, thread_id, role, content, timestamp, chart_result)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  
  const chartResultJson = chartResult ? JSON.stringify(chartResult) : null;
  stmt.run(id, threadId, role, content, now, chartResultJson);
  
  // Update thread timestamp
  updateThreadTimestamp(threadId);
  
  return {
    id,
    thread_id: threadId,
    role,
    content,
    timestamp: now,
    chart_result: chartResultJson,
  };
}

export function getMessages(threadId: string): Message[] {
  const stmt = db.prepare(`
    SELECT * FROM messages 
    WHERE thread_id = ? 
    ORDER BY timestamp ASC
  `);
  
  return stmt.all(threadId) as Message[];
}

export function getMessageCount(threadId: string): number {
  const stmt = db.prepare(`
    SELECT COUNT(*) as count 
    FROM messages 
    WHERE thread_id = ?
  `);
  
  const result = stmt.get(threadId) as { count: number };
  return result.count;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

export function generateThreadTitle(userMessage: string): string {
  // Extract first few words as title
  const words = userMessage.split(' ').slice(0, 5).join(' ');
  return words.length > 50 ? words.substring(0, 47) + '...' : words;
}

// ============================================================================
// PROJECT OPERATIONS
// ============================================================================

export function createProject(name: string, description?: string): Project {
  const id = randomUUID();
  const now = new Date().toISOString();
  
  const stmt = db.prepare(`
    INSERT INTO projects (id, name, description, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  stmt.run(id, name, description || null, now, now);
  
  return {
    id,
    name,
    description: description || null,
    created_at: now,
    updated_at: now,
  };
}

export function getAllProjects(): Project[] {
  const stmt = db.prepare(`
    SELECT * FROM projects
    ORDER BY updated_at DESC
  `);
  
  return stmt.all() as Project[];
}

export function getProject(id: string): Project | null {
  const stmt = db.prepare('SELECT * FROM projects WHERE id = ?');
  return stmt.get(id) as Project | null;
}

export function getProjectWithThreads(id: string): (Project & { threads: Thread[] }) | null {
  const project = getProject(id);
  if (!project) return null;
  
  const threadsStmt = db.prepare(`
    SELECT * FROM threads
    WHERE project_id = ?
    ORDER BY updated_at DESC
  `);
  
  const threads = threadsStmt.all(id) as Thread[];
  
  return {
    ...project,
    threads
  };
}

export function deleteProject(id: string): void {
  const stmt = db.prepare('DELETE FROM projects WHERE id = ?');
  stmt.run(id);
}

export function createThreadInProject(projectId: string, title: string = 'New Thread'): Thread {
  const id = randomUUID();
  const now = new Date().toISOString();
  
  const stmt = db.prepare(`
    INSERT INTO threads (id, project_id, title, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  stmt.run(id, projectId, title, now, now);
  
  return {
    id,
    title,
    created_at: now,
    updated_at: now,
  };
}

// ============================================================================
// FILE OPERATIONS
// ============================================================================

export function saveFile(
  threadId: string,
  fileId: string,
  filename: string,
  filepath: string,
  mimeType: string,
  size: number
): File {
  const now = new Date().toISOString();
  
  const stmt = db.prepare(`
    INSERT INTO files (id, thread_id, filename, filepath, mime_type, size, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run(fileId, threadId, filename, filepath, mimeType, size, now);
  
  return {
    id: fileId,
    thread_id: threadId,
    filename,
    filepath,
    mime_type: mimeType,
    size,
    created_at: now
  };
}

export function getThreadFiles(threadId: string): File[] {
  const stmt = db.prepare(`
    SELECT * FROM files
    WHERE thread_id = ?
    ORDER BY created_at DESC
  `);
  
  return stmt.all(threadId) as File[];
}

export function getFile(fileId: string): File | null {
  const stmt = db.prepare('SELECT * FROM files WHERE id = ?');
  return stmt.get(fileId) as File | null;
}

export function deleteFile(fileId: string): void {
  const stmt = db.prepare('DELETE FROM files WHERE id = ?');
  stmt.run(fileId);
}

// ============================================================================
// ARTIFACT OPERATIONS
// ============================================================================

export function saveArtifact(
  threadId: string,
  type: 'chart' | 'table' | 'insight' | 'code',
  title: string,
  content: object,
  messageId?: string
): Artifact {
  const id = randomUUID();
  const now = new Date().toISOString();
  
  // Get current max position for this thread
  const posStmt = db.prepare(`
    SELECT COALESCE(MAX(position), -1) + 1 as next_position
    FROM artifacts
    WHERE thread_id = ?
  `);
  const { next_position } = posStmt.get(threadId) as { next_position: number };
  
  const stmt = db.prepare(`
    INSERT INTO artifacts (id, thread_id, type, title, content, position, created_at, created_by_message_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run(
    id,
    threadId,
    type,
    title,
    JSON.stringify(content),
    next_position,
    now,
    messageId || null
  );
  
  return {
    id,
    thread_id: threadId,
    type,
    title,
    content: JSON.stringify(content),
    position: next_position,
    created_at: now,
    created_by_message_id: messageId || null
  };
}

export function getThreadArtifacts(threadId: string): Artifact[] {
  const stmt = db.prepare(`
    SELECT * FROM artifacts
    WHERE thread_id = ?
    ORDER BY position ASC, created_at ASC
  `);
  
  return stmt.all(threadId) as Artifact[];
}

export function getArtifact(artifactId: string): Artifact | null {
  const stmt = db.prepare('SELECT * FROM artifacts WHERE id = ?');
  return stmt.get(artifactId) as Artifact | null;
}

export function updateArtifact(artifactId: string, content: string): void {
  const stmt = db.prepare(`
    UPDATE artifacts
    SET content = ?
    WHERE id = ?
  `);
  stmt.run(content, artifactId);
}

export function deleteArtifact(artifactId: string): void {
  const stmt = db.prepare('DELETE FROM artifacts WHERE id = ?');
  stmt.run(artifactId);
}

export function updateArtifactPosition(artifactId: string, position: number): void {
  const stmt = db.prepare(`
    UPDATE artifacts
    SET position = ?
    WHERE id = ?
  `);
  stmt.run(position, artifactId);
}
