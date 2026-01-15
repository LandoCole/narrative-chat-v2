/**
 * RAG Service for Observable Plot Documentation
 * 
 * Provides semantic search over Observable Plot documentation using:
 * - Transformers.js for embeddings (all-MiniLM-L6-v2)
 * - HNSW for fast vector similarity search
 * 
 * This service loads documentation chunks, generates embeddings,
 * and enables semantic search for Agent 3.
 */

import { pipeline } from '@xenova/transformers';
import hnswlib from 'hnswlib-node';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface DocumentChunk {
  id: string;
  topic: string;
  title: string;
  content: string;
  keywords: string[];
  chart_types: string[];
}

interface SearchResult {
  chunk: DocumentChunk;
  score: number;
}

class RAGService {
  private embedder: any = null;
  private index: any = null;
  private chunks: DocumentChunk[] = [];
  private isInitialized = false;
  private initPromise: Promise<void> | null = null;

  /**
   * Initialize the RAG service
   * Loads documentation, generates embeddings, and builds vector index
   */
  async initialize(): Promise<void> {
    // Return existing initialization if in progress
    if (this.initPromise) {
      return this.initPromise;
    }

    // Return immediately if already initialized
    if (this.isInitialized) {
      return;
    }

    this.initPromise = this._initialize();
    return this.initPromise;
  }

  private async _initialize(): Promise<void> {
    try {
      console.log('[RAG] Initializing RAG service...');

      // 1. Load embedding model
      console.log('[RAG] Loading embedding model...');
      this.embedder = await pipeline(
        'feature-extraction',
        'Xenova/all-MiniLM-L6-v2'
      );
      console.log('[RAG] Embedding model loaded');

      // 2. Load documentation chunks
      console.log('[RAG] Loading documentation chunks...');
      const docsPath = path.join(__dirname, '../documentation/observable_plot_chunks.json');
      const docsContent = await fs.readFile(docsPath, 'utf-8');
      this.chunks = JSON.parse(docsContent);
      console.log(`[RAG] Loaded ${this.chunks.length} documentation chunks`);

      // 3. Generate embeddings for all chunks
      console.log('[RAG] Generating embeddings...');
      const embeddings: number[][] = [];
      
      for (let i = 0; i < this.chunks.length; i++) {
        const chunk = this.chunks[i];
        // Combine title, content, and keywords for better semantic matching
        const text = `${chunk.title}\n${chunk.content}\nKeywords: ${chunk.keywords.join(', ')}`;
        const embedding = await this.generateEmbedding(text);
        embeddings.push(embedding);
        
        if ((i + 1) % 10 === 0) {
          console.log(`[RAG] Generated ${i + 1}/${this.chunks.length} embeddings`);
        }
      }
      console.log('[RAG] All embeddings generated');

      // 4. Build HNSW index
      console.log('[RAG] Building vector index...');
      const dimension = embeddings[0].length;
      this.index = new hnswlib.HierarchicalNSW('cosine', dimension);
      this.index.initIndex(this.chunks.length);

      for (let i = 0; i < embeddings.length; i++) {
        this.index.addPoint(embeddings[i], i);
      }

      console.log('[RAG] Vector index built');
      this.isInitialized = true;
      console.log('[RAG] RAG service initialized successfully');
    } catch (error) {
      console.error('[RAG] Failed to initialize RAG service:', error);
      this.initPromise = null;
      throw error;
    }
  }

  /**
   * Generate embedding for a text string
   */
  private async generateEmbedding(text: string): Promise<number[]> {
    if (!this.embedder) {
      throw new Error('Embedder not initialized');
    }

    const output = await this.embedder(text, {
      pooling: 'mean',
      normalize: true
    });

    return Array.from(output.data);
  }

  /**
   * Search documentation for relevant chunks
   * 
   * @param query - Natural language query
   * @param topK - Number of results to return (default: 5)
   * @param filterByChartType - Optional chart type filter
   * @returns Array of search results with chunks and scores
   */
  async search(
    query: string,
    topK: number = 5,
    filterByChartType?: string
  ): Promise<SearchResult[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (!this.index) {
      throw new Error('Index not initialized');
    }

    // Generate query embedding
    const queryEmbedding = await this.generateEmbedding(query);

    // Search index
    const result = this.index.searchKnn(queryEmbedding, topK * 2); // Get more to allow filtering

    // Map results to chunks with scores
    let results: SearchResult[] = result.neighbors.map((idx: number, i: number) => ({
      chunk: this.chunks[idx],
      score: 1 - result.distances[i] // Convert distance to similarity score
    }));

    // Filter by chart type if specified
    if (filterByChartType) {
      results = results.filter(r => 
        r.chunk.chart_types.length === 0 || // Include general docs
        r.chunk.chart_types.includes(filterByChartType)
      );
    }

    // Return top K after filtering
    return results.slice(0, topK);
  }

  /**
   * Search for multiple queries and combine results
   * Useful for complex chart generation that needs multiple pieces of info
   */
  async multiSearch(
    queries: string[],
    topKPerQuery: number = 3
  ): Promise<SearchResult[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    const allResults: SearchResult[] = [];
    const seenIds = new Set<string>();

    for (const query of queries) {
      const results = await this.search(query, topKPerQuery);
      
      for (const result of results) {
        // Deduplicate by chunk ID
        if (!seenIds.has(result.chunk.id)) {
          seenIds.add(result.chunk.id);
          allResults.push(result);
        }
      }
    }

    // Sort by score
    allResults.sort((a, b) => b.score - a.score);

    return allResults;
  }

  /**
   * Get specific documentation by topic
   */
  async getByTopic(topic: string, limit: number = 10): Promise<DocumentChunk[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    return this.chunks
      .filter(chunk => chunk.topic === topic)
      .slice(0, limit);
  }

  /**
   * Get documentation for specific chart types
   */
  async getByChartType(chartType: string): Promise<DocumentChunk[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    return this.chunks.filter(chunk => 
      chunk.chart_types.includes(chartType)
    );
  }

  /**
   * Format search results as context for LLM
   */
  formatResultsAsContext(results: SearchResult[]): string {
    if (results.length === 0) {
      return 'No relevant documentation found.';
    }

    let context = '# Observable Plot Documentation Context\n\n';
    
    for (const result of results) {
      context += `## ${result.chunk.title}\n\n`;
      context += `${result.chunk.content}\n\n`;
      context += `---\n\n`;
    }

    return context;
  }

  /**
   * Health check
   */
  isReady(): boolean {
    return this.isInitialized;
  }
}

// Singleton instance
export const ragService = new RAGService();

// Initialize on module load (async, non-blocking)
ragService.initialize().catch(err => {
  console.error('[RAG] Failed to initialize on startup:', err);
});

export default ragService;
