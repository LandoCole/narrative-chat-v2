import { kernelManager } from './kernelManager.js';
import { repairDataTransformCode } from '../agents/dataTransformer.js';
import { validateChartData, generateUserFriendlyError } from './dataValidator.js';
import type { DataContract, FileInspectionResult, ValidationResult } from '../schemas/index.js';

const MAX_REPAIR_ATTEMPTS = 5;

interface ExecutionResult {
  success: boolean;
  chartData?: any[];
  dataSchema?: Record<string, string>;
  pythonCode: string;
  validationResult?: ValidationResult;
  error?: string;
  attempts: number;
}

/**
 * Execute Python code with automatic error repair (up to 5 attempts)
 */
export async function executeWithRepair(
  initialCode: string,
  dataContract: DataContract,
  fileMetadata: Record<string, FileInspectionResult>
): Promise<ExecutionResult> {
  let currentCode = initialCode;
  let attempts = 0;

  while (attempts < MAX_REPAIR_ATTEMPTS) {
    attempts++;
    console.log(`🔄 Execution attempt ${attempts}/${MAX_REPAIR_ATTEMPTS}`);

    try {
      // Execute the Python code
      const result = await kernelManager.execute(currentCode);

      if (result.success) {
        // Extract chart_data and data_schema
        let chartData: any[];
        let dataSchema: Record<string, string>;

        try {
          chartData = await kernelManager.getVariable('chart_data');
          dataSchema = await kernelManager.getVariable('data_schema');
        } catch (error) {
          throw new Error(
            `Failed to extract variables: ${error instanceof Error ? error.message : 'Unknown error'}`
          );
        }

        // Validate the data
        const validationResult = validateChartData(chartData, dataSchema, dataContract);

        if (validationResult.valid) {
          console.log(`✅ Execution successful on attempt ${attempts}`);
          return {
            success: true,
            chartData,
            dataSchema,
            pythonCode: currentCode,
            validationResult,
            attempts,
          };
        } else {
          // Validation failed - treat as error and repair
          console.log(`⚠️  Validation failed: ${validationResult.errors.join(', ')}`);
          
          if (attempts >= MAX_REPAIR_ATTEMPTS) {
            return {
              success: false,
              pythonCode: currentCode,
              error: `Data validation failed: ${validationResult.errors.join('; ')}`,
              attempts,
            };
          }

          // Try to repair based on validation errors
          currentCode = await repairDataTransformCode(
            currentCode,
            `Validation failed: ${validationResult.errors.join('; ')}`,
            validationResult.errors,
            {
              data_contract: dataContract,
              file_metadata: fileMetadata,
              attempt_number: attempts,
            }
          );
        }
      } else {
        // Execution failed
        console.log(`❌ Execution failed: ${result.error?.ename}: ${result.error?.evalue}`);

        if (attempts >= MAX_REPAIR_ATTEMPTS) {
          // All attempts exhausted
          const availableColumns = Object.values(fileMetadata)
            .flatMap((meta) => meta.column_names);
          
          const userFriendlyError = generateUserFriendlyError(
            result.error?.evalue || 'Unknown error',
            result.error?.traceback || [],
            availableColumns
          );

          return {
            success: false,
            pythonCode: currentCode,
            error: userFriendlyError,
            attempts,
          };
        }

        // Attempt repair
        currentCode = await repairDataTransformCode(
          currentCode,
          `${result.error?.ename}: ${result.error?.evalue}`,
          result.error?.traceback || [],
          {
            data_contract: dataContract,
            file_metadata: fileMetadata,
            attempt_number: attempts,
          }
        );
      }
    } catch (error) {
      console.error(`❌ Unexpected error during execution:`, error);

      if (attempts >= MAX_REPAIR_ATTEMPTS) {
        return {
          success: false,
          pythonCode: currentCode,
          error: `Execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          attempts,
        };
      }

      // Try to repair
      try {
        currentCode = await repairDataTransformCode(
          currentCode,
          error instanceof Error ? error.message : 'Unknown error',
          [],
          {
            data_contract: dataContract,
            file_metadata: fileMetadata,
            attempt_number: attempts,
          }
        );
      } catch (repairError) {
        // Repair failed, return error
        return {
          success: false,
          pythonCode: currentCode,
          error: `Failed to repair code: ${repairError instanceof Error ? repairError.message : 'Unknown error'}`,
          attempts,
        };
      }
    }
  }

  // Should never reach here, but just in case
  return {
    success: false,
    pythonCode: currentCode,
    error: 'Maximum repair attempts exceeded',
    attempts: MAX_REPAIR_ATTEMPTS,
  };
}
