import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { parseIntent } from '../agents/intentParser.js';
import { resolveChartType } from '../tools/chartResolver.js';
import { resolveTheme } from '../tools/themeResolver.js';
import { inspectFile } from '../tools/fileInspector.js';
import { generateDataTransformCode } from '../agents/dataTransformer.js';
import { executeWithRepair } from '../services/executionOrchestrator.js';
import { ThreadExecuteRequestSchema, type ThreadExecuteRequest } from '../schemas/index.js';
import fs from 'fs';
import path from 'path';

const router = Router();

/**
 * POST /thread/execute
 * Main endpoint for chart generation pipeline
 */
router.post('/execute', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Validate request
    const input: ThreadExecuteRequest = ThreadExecuteRequestSchema.parse(req.body);

    console.log(`\n🚀 Starting chart generation for session: ${input.session_id}`);
    console.log(`   Message: "${input.message}"`);
    console.log(`   Badges: ${input.badges.length}`);

    // Generate thread_id if not provided
    const threadId = input.thread_id || uuidv4();

    // Step 1: Parse Intent (Agent 1)
    console.log('\n📝 Step 1: Parsing intent...');
    const intent = await parseIntent({
      user_message: input.message,
      badges: input.badges,
    });
    console.log(`   ✅ Intent parsed: ${intent.data_intent.substring(0, 100)}...`);

    // Step 2: Resolve Chart Type
    console.log('\n📊 Step 2: Resolving chart type...');
    const chartTypeResult = await resolveChartType({
      data_intent: intent.data_intent,
      chart_type_hint: intent.chart_type_hint,
      x_axis_intent: intent.x_axis_intent,
      y_axis_intent: intent.y_axis_intent,
    });
    console.log(`   ✅ Chart type: ${chartTypeResult.chart_type} (${chartTypeResult.chart_name})`);

    // Step 3: Resolve Theme
    console.log('\n🎨 Step 3: Resolving theme...');
    const theme = resolveTheme(intent.theme);
    console.log(`   ✅ Theme: ${theme.theme_name}`);

    // Step 4: Inspect Uploaded Files (if any)
    console.log('\n🔍 Step 4: Inspecting uploaded files...');
    
    // Check for uploaded files in session directory
    const uploadDir = process.env.UPLOAD_DIR || './uploads';
    const sessionDir = path.join(uploadDir, input.session_id);
    
    let fileId: string;
    let filePath: string;
    
    if (fs.existsSync(sessionDir)) {
      // Get the most recent uploaded file
      const files = fs.readdirSync(sessionDir)
        .filter(f => f.endsWith('.csv'))
        .map(f => ({
          name: f,
          path: path.join(sessionDir, f),
          time: fs.statSync(path.join(sessionDir, f)).mtimeMs
        }))
        .sort((a, b) => b.time - a.time);
      
      if (files.length > 0) {
        fileId = path.basename(files[0].name, '.csv');
        filePath = files[0].path;
        console.log(`   📁 Using uploaded file: ${files[0].name}`);
      } else {
        // Fallback to test data
        fileId = 'test-file-1';
        filePath = path.join(process.cwd(), 'test_data/sales_data.csv');
        console.log(`   📁 No uploaded files found, using test data`);
      }
    } else {
      // Fallback to test data
      fileId = 'test-file-1';
      filePath = path.join(process.cwd(), 'test_data/sales_data.csv');
      console.log(`   📁 No session directory found, using test data`);
    }
    
    const fileMetadata = await inspectFile(fileId, filePath);
    console.log(`   ✅ File inspected: ${fileMetadata.row_count} rows, ${fileMetadata.column_names.length} columns`);

    // Step 5: Generate Data Transformation Code (Agent 2)
    console.log('\n🐍 Step 5: Generating Python transformation code...');
    const pythonCode = await generateDataTransformCode({
      data_intent: intent.data_intent,
      data_contract: chartTypeResult.data_contract,
      available_files: {
        [fileId]: filePath,
      },
      file_metadata: {
        [fileId]: fileMetadata,
      },
      example_data: chartTypeResult.example_data,
    });
    console.log(`   ✅ Code generated (${pythonCode.split('\n').length} lines)`);

    // Step 6: Execute with Error Repair
    console.log('\n⚙️  Step 6: Executing Python code...');
    const executionResult = await executeWithRepair(
      pythonCode,
      chartTypeResult.data_contract,
      {
        [fileId]: fileMetadata,
      }
    );

    if (!executionResult.success) {
      console.error(`   ❌ Execution failed after ${executionResult.attempts} attempts`);
      return res.status(400).json({
        error: true,
        error_type: 'execution_error',
        message: executionResult.error,
        details: {
          attempts: executionResult.attempts,
          python_code: executionResult.pythonCode,
        },
      });
    }

    console.log(`   ✅ Execution successful (${executionResult.attempts} attempts)`);
    console.log(`   📊 Generated ${executionResult.chartData!.length} data points`);

    // Step 7: Build Chart Spec
    console.log('\n🎯 Step 7: Building chart specification...');
    const chartSpec = {
      mark: chartTypeResult.chart_type,
      ...buildChartOptions(chartTypeResult.chart_type, theme),
    };

    // Step 8: Generate Title
    const title = generateTitle(intent.data_intent, chartTypeResult.chart_name);

    const totalTime = Date.now() - startTime;
    console.log(`\n✅ Chart generation complete in ${totalTime}ms`);

    // Return response
    return res.json({
      thread_id: threadId,
      chart_spec: chartSpec,
      data: executionResult.chartData,
      python_code: executionResult.pythonCode,
      title,
      summary: intent.options?.include_summary ? generateSummary(executionResult.validationResult!) : undefined,
      metadata: {
        execution_time: totalTime,
        attempts: executionResult.attempts,
        data_summary: executionResult.validationResult!.data_summary,
      },
    });
  } catch (error) {
    console.error('❌ Error in /thread/execute:', error);
    
    return res.status(500).json({
      error: true,
      error_type: 'internal_error',
      message: error instanceof Error ? error.message : 'Unknown error occurred',
      details: error instanceof Error ? error.stack : undefined,
    });
  }
});

/**
 * Helper: Build chart options based on chart type and theme
 */
function buildChartOptions(chartType: string, theme: any) {
  return {
    x: 'x',
    y: 'y',
    stroke: chartType.includes('line') || chartType.includes('area') ? 'stroke' : undefined,
    fill: chartType.includes('bar') || chartType.includes('area') ? 'fill' : undefined,
    tip: true,
    marginLeft: 50,
    marginRight: 20,
    marginTop: 20,
    marginBottom: 40,
    style: {
      fontSize: theme.typography.fontSize,
      fontFamily: theme.typography.fontFamily,
    },
    color: {
      legend: true,
    },
  };
}

/**
 * Helper: Generate title from intent
 */
function generateTitle(dataIntent: string, chartName: string): string {
  // Simple title generation - can be enhanced with LLM
  const words = dataIntent.split(' ').slice(0, 8);
  return words.join(' ').replace(/^./, (str) => str.toUpperCase());
}

/**
 * Helper: Generate summary from validation result
 */
function generateSummary(validationResult: any): string {
  const { row_count, x_range, y_range } = validationResult.data_summary;
  
  let summary = `This chart displays ${row_count} data points.`;
  
  if (x_range) {
    summary += ` The x-axis ranges from ${x_range[0]} to ${x_range[1]}.`;
  }
  
  if (y_range) {
    summary += ` The y-axis ranges from ${y_range[0]} to ${y_range[1]}.`;
  }
  
  return summary;
}

export default router;
