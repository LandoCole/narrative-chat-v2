-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Threads table (updated to belong to projects)
CREATE TABLE IF NOT EXISTS threads (
  id TEXT PRIMARY KEY,
  project_id TEXT,
  title TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Messages table (updated with agentic fields)
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  thinking TEXT, -- Agent's thinking process
  tool_calls TEXT, -- JSON array of tool calls
  artifacts TEXT, -- JSON array of artifact IDs
  chart_result TEXT, -- DEPRECATED: kept for backward compatibility
  FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE
);

-- Artifacts table (charts, tables, insights, code)
CREATE TABLE IF NOT EXISTS artifacts (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('chart', 'table', 'insight', 'code')),
  title TEXT NOT NULL,
  content TEXT NOT NULL, -- JSON
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by_message_id TEXT,
  FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE
);

-- Files table (uploaded data files)
CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL,
  filename TEXT NOT NULL,
  filepath TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE
);

-- Slides table (presentation slides)
CREATE TABLE IF NOT EXISTS slides (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL,
  title TEXT NOT NULL,
  aspect_ratio TEXT NOT NULL DEFAULT '16:9',
  mode TEXT NOT NULL DEFAULT 'presentation',
  width INTEGER NOT NULL DEFAULT 1920,
  height INTEGER NOT NULL DEFAULT 1080,
  grid TEXT NOT NULL DEFAULT '{}',
  elements TEXT NOT NULL DEFAULT '[]',
  filters TEXT NOT NULL DEFAULT '[]',
  theme TEXT NOT NULL DEFAULT '{}',
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE
);

-- Data tables (structured data storage)
CREATE TABLE IF NOT EXISTS data_tables (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  columns TEXT NOT NULL DEFAULT '[]', -- JSON array of column definitions
  row_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE
);

-- Data rows (actual data stored as JSON)
CREATE TABLE IF NOT EXISTS data_rows (
  id TEXT PRIMARY KEY,
  table_id TEXT NOT NULL,
  data TEXT NOT NULL, -- JSON object with column values
  row_index INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (table_id) REFERENCES data_tables(id) ON DELETE CASCADE
);

-- Table relationships
CREATE TABLE IF NOT EXISTS table_relationships (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL,
  from_table TEXT NOT NULL,
  from_column TEXT NOT NULL,
  to_table TEXT NOT NULL,
  to_column TEXT NOT NULL,
  relationship_type TEXT NOT NULL CHECK(relationship_type IN ('one-to-one', 'one-to-many', 'many-to-many')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_messages_thread_id ON messages(thread_id);
CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON messages(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_threads_updated_at ON threads(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_threads_project_id ON threads(project_id);
CREATE INDEX IF NOT EXISTS idx_artifacts_thread_id ON artifacts(thread_id);
CREATE INDEX IF NOT EXISTS idx_artifacts_position ON artifacts(thread_id, position);
CREATE INDEX IF NOT EXISTS idx_files_thread_id ON files(thread_id);
CREATE INDEX IF NOT EXISTS idx_slides_thread_id ON slides(thread_id);
CREATE INDEX IF NOT EXISTS idx_slides_position ON slides(thread_id, position);
CREATE INDEX IF NOT EXISTS idx_data_tables_thread_id ON data_tables(thread_id);
CREATE INDEX IF NOT EXISTS idx_data_rows_table_id ON data_rows(table_id);
CREATE INDEX IF NOT EXISTS idx_data_rows_index ON data_rows(table_id, row_index);
CREATE INDEX IF NOT EXISTS idx_table_relationships_thread_id ON table_relationships(thread_id);
