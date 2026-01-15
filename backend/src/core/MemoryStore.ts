/**
 * Memory Store
 * Handles conversation memory, context persistence, and retrieval
 */

export interface Memory {
  id: string;
  thread_id: string;
  type: 'summary' | 'fact' | 'preference' | 'artifact_ref';
  content: string;
  metadata?: Record<string, any>;
  created_at: string;
  relevance_score?: number;
}

export interface ThreadSummary {
  thread_id: string;
  summary: string;
  key_topics: string[];
  artifact_count: number;
  message_count: number;
  last_updated: string;
}

export class MemoryStore {
  constructor(private db: any) {
    this.ensureTable();
  }

  /**
   * Ensure memory table exists
   */
  private ensureTable(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS memories (
        id TEXT PRIMARY KEY,
        thread_id TEXT NOT NULL,
        type TEXT NOT NULL,
        content TEXT NOT NULL,
        metadata TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE
      )
    `);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS thread_summaries (
        thread_id TEXT PRIMARY KEY,
        summary TEXT NOT NULL,
        key_topics TEXT,
        artifact_count INTEGER DEFAULT 0,
        message_count INTEGER DEFAULT 0,
        last_updated TEXT NOT NULL,
        FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE
      )
    `);
  }

  /**
   * Save a memory
   */
  async saveMemory(memory: Omit<Memory, 'id' | 'created_at'>): Promise<Memory> {
    const id = `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO memories (id, thread_id, type, content, metadata, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      memory.thread_id,
      memory.type,
      memory.content,
      memory.metadata ? JSON.stringify(memory.metadata) : null,
      now
    );

    return {
      id,
      ...memory,
      created_at: now
    };
  }

  /**
   * Get memories for a thread
   */
  async getMemories(threadId: string, type?: Memory['type']): Promise<Memory[]> {
    let sql = 'SELECT * FROM memories WHERE thread_id = ?';
    const params: any[] = [threadId];

    if (type) {
      sql += ' AND type = ?';
      params.push(type);
    }

    sql += ' ORDER BY created_at DESC';

    const stmt = this.db.prepare(sql);
    const rows = stmt.all(...params);

    return rows.map((row: any) => ({
      id: row.id,
      thread_id: row.thread_id,
      type: row.type,
      content: row.content,
      metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
      created_at: row.created_at
    }));
  }

  /**
   * Get relevant memories based on query (simple keyword matching for now)
   * Can be enhanced with embeddings for semantic search
   */
  async getRelevantMemories(
    threadId: string,
    query: string,
    limit: number = 5
  ): Promise<Memory[]> {
    // Simple keyword-based relevance for now
    // TODO: Implement embedding-based semantic search
    const allMemories = await this.getMemories(threadId);
    
    const queryWords = query.toLowerCase().split(/\s+/);
    
    const scored = allMemories.map(memory => {
      const contentLower = memory.content.toLowerCase();
      let score = 0;
      
      for (const word of queryWords) {
        if (contentLower.includes(word)) {
          score += 1;
        }
      }
      
      return { memory, score };
    });

    return scored
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(s => ({ ...s.memory, relevance_score: s.score }));
  }

  /**
   * Save or update thread summary
   */
  async saveThreadSummary(summary: ThreadSummary): Promise<void> {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO thread_summaries 
      (thread_id, summary, key_topics, artifact_count, message_count, last_updated)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      summary.thread_id,
      summary.summary,
      JSON.stringify(summary.key_topics),
      summary.artifact_count,
      summary.message_count,
      summary.last_updated
    );
  }

  /**
   * Get thread summary
   */
  async getThreadSummary(threadId: string): Promise<ThreadSummary | null> {
    const stmt = this.db.prepare('SELECT * FROM thread_summaries WHERE thread_id = ?');
    const row = stmt.get(threadId);

    if (!row) return null;

    return {
      thread_id: row.thread_id,
      summary: row.summary,
      key_topics: JSON.parse(row.key_topics || '[]'),
      artifact_count: row.artifact_count,
      message_count: row.message_count,
      last_updated: row.last_updated
    };
  }

  /**
   * Generate a summary of the thread conversation
   * This is a simple implementation - can be enhanced with LLM summarization
   */
  async summarizeThread(threadId: string): Promise<string> {
    // Get existing summary
    const existing = await this.getThreadSummary(threadId);
    if (existing) {
      return existing.summary;
    }

    // Get messages from thread
    const messagesStmt = this.db.prepare(`
      SELECT role, content FROM messages 
      WHERE thread_id = ? 
      ORDER BY timestamp ASC
      LIMIT 20
    `);
    const messages = messagesStmt.all(threadId);

    if (messages.length === 0) {
      return 'No conversation history yet.';
    }

    // Simple summary: extract key points from messages
    const userMessages = messages
      .filter((m: any) => m.role === 'user')
      .map((m: any) => m.content)
      .slice(0, 5);

    const summary = `Conversation with ${messages.length} messages. User topics: ${userMessages.join('; ').substring(0, 200)}...`;

    return summary;
  }

  /**
   * Get memory snapshot for tool context
   */
  async getMemorySnapshot(threadId: string): Promise<{
    threadSummary?: string;
    recentMemories: Memory[];
    userPreferences: Record<string, any>;
  }> {
    const [summary, memories, preferences] = await Promise.all([
      this.summarizeThread(threadId),
      this.getMemories(threadId).then(m => m.slice(0, 10)),
      this.getMemories(threadId, 'preference')
    ]);

    const userPrefs: Record<string, any> = {};
    for (const pref of preferences) {
      if (pref.metadata?.key) {
        userPrefs[pref.metadata.key] = pref.content;
      }
    }

    return {
      threadSummary: summary,
      recentMemories: memories,
      userPreferences: userPrefs
    };
  }

  /**
   * Delete memories for a thread
   */
  async deleteThreadMemories(threadId: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM memories WHERE thread_id = ?');
    stmt.run(threadId);

    const summaryStmt = this.db.prepare('DELETE FROM thread_summaries WHERE thread_id = ?');
    summaryStmt.run(threadId);
  }

  /**
   * Save a user preference
   */
  async savePreference(threadId: string, key: string, value: string): Promise<void> {
    await this.saveMemory({
      thread_id: threadId,
      type: 'preference',
      content: value,
      metadata: { key }
    });
  }

  /**
   * Save a fact extracted from conversation
   */
  async saveFact(threadId: string, fact: string, source?: string): Promise<void> {
    await this.saveMemory({
      thread_id: threadId,
      type: 'fact',
      content: fact,
      metadata: source ? { source } : undefined
    });
  }
}
