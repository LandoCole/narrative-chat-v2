/**
 * Artifact Manager
 * Handles artifact lifecycle, persistence, deduplication, and retrieval
 */

import { Artifact } from './Tool.js';

export interface ArtifactWithMeta extends Artifact {
  thread_id: string;
  slide_id?: string;
  element_id?: string;
  position: number;
  created_at: string;
  updated_at: string;
  version: number;
}

export interface ArtifactQuery {
  thread_id?: string;
  slide_id?: string;
  type?: Artifact['type'];
  limit?: number;
}

export class ArtifactManager {
  constructor(private db: any) {}

  /**
   * Save an artifact to the database
   */
  async save(
    artifact: Artifact,
    threadId: string,
    slideId?: string,
    elementId?: string
  ): Promise<ArtifactWithMeta> {
    const now = new Date().toISOString();
    
    // Check for existing artifact with same ID (update case)
    const existing = await this.getById(artifact.id);
    
    if (existing) {
      return await this.update(artifact.id, artifact.content);
    }

    // Get next position for this thread/slide
    const position = await this.getNextPosition(threadId, slideId);

    const stmt = this.db.prepare(`
      INSERT INTO artifacts (id, thread_id, slide_id, element_id, type, title, content, position, created_at, updated_at, version)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      artifact.id,
      threadId,
      slideId || null,
      elementId || null,
      artifact.type,
      artifact.title,
      JSON.stringify(artifact.content),
      position,
      now,
      now,
      1
    );

    return {
      ...artifact,
      thread_id: threadId,
      slide_id: slideId,
      element_id: elementId,
      position,
      created_at: now,
      updated_at: now,
      version: 1
    };
  }

  /**
   * Save multiple artifacts
   */
  async saveAll(
    artifacts: Artifact[],
    threadId: string,
    slideId?: string
  ): Promise<ArtifactWithMeta[]> {
    const results: ArtifactWithMeta[] = [];
    
    for (const artifact of artifacts) {
      const saved = await this.save(artifact, threadId, slideId);
      results.push(saved);
    }
    
    return results;
  }

  /**
   * Get artifact by ID
   */
  async getById(id: string): Promise<ArtifactWithMeta | null> {
    const stmt = this.db.prepare('SELECT * FROM artifacts WHERE id = ?');
    const row = stmt.get(id);
    
    if (!row) return null;
    
    return this.rowToArtifact(row);
  }

  /**
   * Get artifacts for a thread
   */
  async getForThread(threadId: string): Promise<ArtifactWithMeta[]> {
    const stmt = this.db.prepare(`
      SELECT * FROM artifacts 
      WHERE thread_id = ? 
      ORDER BY position ASC, created_at ASC
    `);
    
    const rows = stmt.all(threadId);
    return rows.map((row: any) => this.rowToArtifact(row));
  }

  /**
   * Get artifacts for a slide
   */
  async getForSlide(slideId: string): Promise<ArtifactWithMeta[]> {
    const stmt = this.db.prepare(`
      SELECT * FROM artifacts 
      WHERE slide_id = ? 
      ORDER BY position ASC
    `);
    
    const rows = stmt.all(slideId);
    return rows.map((row: any) => this.rowToArtifact(row));
  }

  /**
   * Query artifacts with filters
   */
  async query(query: ArtifactQuery): Promise<ArtifactWithMeta[]> {
    let sql = 'SELECT * FROM artifacts WHERE 1=1';
    const params: any[] = [];

    if (query.thread_id) {
      sql += ' AND thread_id = ?';
      params.push(query.thread_id);
    }

    if (query.slide_id) {
      sql += ' AND slide_id = ?';
      params.push(query.slide_id);
    }

    if (query.type) {
      sql += ' AND type = ?';
      params.push(query.type);
    }

    sql += ' ORDER BY position ASC, created_at ASC';

    if (query.limit) {
      sql += ' LIMIT ?';
      params.push(query.limit);
    }

    const stmt = this.db.prepare(sql);
    const rows = stmt.all(...params);
    
    return rows.map((row: any) => this.rowToArtifact(row));
  }

  /**
   * Update artifact content
   */
  async update(id: string, content: any): Promise<ArtifactWithMeta> {
    const now = new Date().toISOString();
    
    const stmt = this.db.prepare(`
      UPDATE artifacts 
      SET content = ?, updated_at = ?, version = version + 1
      WHERE id = ?
    `);
    
    stmt.run(JSON.stringify(content), now, id);
    
    const updated = await this.getById(id);
    if (!updated) {
      throw new Error(`Artifact ${id} not found after update`);
    }
    
    return updated;
  }

  /**
   * Update artifact position
   */
  async updatePosition(id: string, position: number): Promise<void> {
    const stmt = this.db.prepare(`
      UPDATE artifacts SET position = ? WHERE id = ?
    `);
    stmt.run(position, id);
  }

  /**
   * Link artifact to a slide element
   */
  async linkToElement(artifactId: string, elementId: string): Promise<void> {
    const stmt = this.db.prepare(`
      UPDATE artifacts SET element_id = ? WHERE id = ?
    `);
    stmt.run(elementId, artifactId);
  }

  /**
   * Delete artifact
   */
  async delete(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM artifacts WHERE id = ?');
    stmt.run(id);
  }

  /**
   * Generate summary of artifact for context injection
   */
  async generateSummary(id: string): Promise<string> {
    const artifact = await this.getById(id);
    if (!artifact) return '';

    switch (artifact.type) {
      case 'chart':
        const chartContent = artifact.content;
        return `Chart "${artifact.title}": ${chartContent.type} chart showing ${chartContent.y?.label || 'values'} by ${chartContent.x?.label || 'category'} with ${chartContent.data?.length || 0} data points`;
      
      case 'table':
        return `Table "${artifact.title}": ${artifact.content.rows?.length || 0} rows`;
      
      case 'insight':
        return `Insight "${artifact.title}": ${artifact.content.summary || artifact.content}`;
      
      default:
        return `${artifact.type} "${artifact.title}"`;
    }
  }

  /**
   * Get summaries for all artifacts in a thread
   */
  async getThreadSummaries(threadId: string): Promise<string[]> {
    const artifacts = await this.getForThread(threadId);
    const summaries: string[] = [];
    
    for (const artifact of artifacts) {
      const summary = await this.generateSummary(artifact.id);
      if (summary) summaries.push(summary);
    }
    
    return summaries;
  }

  /**
   * Get next position for ordering
   */
  private async getNextPosition(threadId: string, slideId?: string): Promise<number> {
    let sql = 'SELECT COALESCE(MAX(position), -1) + 1 as next_position FROM artifacts WHERE thread_id = ?';
    const params: any[] = [threadId];

    if (slideId) {
      sql = 'SELECT COALESCE(MAX(position), -1) + 1 as next_position FROM artifacts WHERE slide_id = ?';
      params[0] = slideId;
    }

    const stmt = this.db.prepare(sql);
    const result = stmt.get(...params) as { next_position: number };
    
    return result.next_position;
  }

  /**
   * Convert database row to artifact object
   */
  private rowToArtifact(row: any): ArtifactWithMeta {
    return {
      id: row.id,
      type: row.type,
      title: row.title,
      content: JSON.parse(row.content),
      metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
      thread_id: row.thread_id,
      slide_id: row.slide_id,
      element_id: row.element_id,
      position: row.position,
      created_at: row.created_at,
      updated_at: row.updated_at,
      version: row.version || 1
    };
  }
}
