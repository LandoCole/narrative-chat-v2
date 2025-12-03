import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { parseIntent } from './agents/intentParser.js';
import { resolveChartType, listChartTypes } from './tools/chartResolver.js';
import { resolveTheme, listThemes } from './tools/themeResolver.js';
import { IntentParserInputSchema, ChartTypeResolverInputSchema } from './schemas/index.js';
import { kernelManager } from './services/kernelManager.js';
import threadRouter from './routes/thread.js';
import uploadRouter from './routes/upload.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Test endpoint for Agent 1 (Intent Parser)
app.post('/test/parse-intent', async (req: Request, res: Response) => {
  try {
    const input = IntentParserInputSchema.parse(req.body);
    const result = await parseIntent(input);
    res.json(result);
  } catch (error) {
    console.error('Error parsing intent:', error);
    res.status(400).json({
      error: true,
      error_type: 'validation_error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Test endpoint for Chart Type Resolver
app.post('/test/resolve-chart', async (req: Request, res: Response) => {
  try {
    const input = ChartTypeResolverInputSchema.parse(req.body);
    const result = await resolveChartType(input);
    res.json(result);
  } catch (error) {
    console.error('Error resolving chart type:', error);
    res.status(400).json({
      error: true,
      error_type: 'validation_error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Test endpoint for Theme Resolver
app.get('/test/resolve-theme/:themeName', (req: Request, res: Response) => {
  try {
    const theme = resolveTheme(req.params.themeName);
    res.json(theme);
  } catch (error) {
    console.error('Error resolving theme:', error);
    res.status(400).json({
      error: true,
      error_type: 'validation_error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// List available chart types
app.get('/charts', (req: Request, res: Response) => {
  res.json({
    chart_types: listChartTypes()
  });
});

// List available themes
app.get('/themes', (req: Request, res: Response) => {
  res.json({
    themes: listThemes()
  });
});

// Phase 2 Routes
app.use('/upload', uploadRouter);
app.use('/thread', threadRouter);

// Kernel status endpoint
app.get('/kernel/status', (req: Request, res: Response) => {
  res.json({
    status: kernelManager.getStatus(),
    ready: kernelManager.isReady(),
  });
});

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Narrative Backend Server running on port ${PORT}`);
  console.log(`📊 Available chart types: ${listChartTypes().length}`);
  console.log(`🎨 Available themes: ${listThemes().length}`);
  console.log(`\n✅ Phase 1 Foundation: Agent 1 & Chart/Theme Resolvers ready`);
  console.log(`✅ Phase 2 Data Pipeline: File Upload & Execution ready`);
  
  // Wait for kernel to initialize
  console.log(`\n⏳ Waiting for Jupyter kernel to initialize...`);
  let attempts = 0;
  while (!kernelManager.isReady() && attempts < 10) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    attempts++;
  }
  
  if (kernelManager.isReady()) {
    console.log(`✅ Jupyter kernel ready (${kernelManager.getStatus()})`);
  } else {
    console.warn(`⚠️  Jupyter kernel not ready yet. Status: ${kernelManager.getStatus()}`);
    console.warn(`   Make sure Jupyter server is running on port ${process.env.JUPYTER_PORT || '8889'}`);
  }
});
