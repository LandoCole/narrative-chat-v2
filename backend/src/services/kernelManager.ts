import { KernelManager, ServerConnection, Kernel } from '@jupyterlab/services';

// Configuration
const EXECUTION_TIMEOUT = parseInt(process.env.EXECUTION_TIMEOUT || '60000', 10);
const KERNEL_NAME = process.env.PYTHON_KERNEL_NAME || 'narrative-kernel';

interface ExecutionResult {
  success: boolean;
  output?: string;
  error?: {
    ename: string;
    evalue: string;
    traceback: string[];
  };
  executionTime: number;
}

class JupyterKernelManager {
  private kernel: Kernel.IKernelConnection | null = null;
  private kernelManager: KernelManager | null = null;
  private isInitializing = false;

  /**
   * Initialize the Jupyter kernel
   */
  async initialize(): Promise<void> {
    if (this.kernel || this.isInitializing) {
      return;
    }

    this.isInitializing = true;

    try {
      console.log('🔧 Initializing Jupyter kernel...');

      // Create server connection settings
      const jupyterPort = process.env.JUPYTER_PORT || '8889';
      const jupyterToken = process.env.JUPYTER_TOKEN || '8eb3b5cece1723e9ebfe1330efa30c3f2e226c4f80b1e5ae';
      
      const serverSettings = ServerConnection.makeSettings({
        baseUrl: `http://localhost:${jupyterPort}`,
        wsUrl: `ws://localhost:${jupyterPort}`,
        token: jupyterToken,
        appendToken: true,
      });

      // Create kernel manager
      this.kernelManager = new KernelManager({ serverSettings });

      // Start a new kernel
      this.kernel = await this.kernelManager.startNew({
        name: KERNEL_NAME,
      });

      console.log(`✅ Jupyter kernel started: ${this.kernel.id}`);
      console.log(`   Kernel name: ${KERNEL_NAME}`);
      console.log(`   Timeout: ${EXECUTION_TIMEOUT}ms`);

      // Set up kernel restart handler
      this.kernel.statusChanged.connect((_, status) => {
        console.log(`📊 Kernel status: ${status}`);
        if (status === 'dead') {
          console.error('❌ Kernel died, attempting restart...');
          this.restart();
        }
      });

      this.isInitializing = false;
    } catch (error) {
      this.isInitializing = false;
      console.error('❌ Failed to initialize Jupyter kernel:', error);
      throw new Error(`Kernel initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Execute Python code in the kernel
   */
  async execute(code: string): Promise<ExecutionResult> {
    if (!this.kernel) {
      await this.initialize();
    }

    if (!this.kernel) {
      throw new Error('Kernel not initialized');
    }

    const startTime = Date.now();

    return new Promise((resolve, reject) => {
      const future = this.kernel!.requestExecute({ code });
      let output = '';
      let error: ExecutionResult['error'];
      let timeoutId: NodeJS.Timeout;

      // Set timeout
      timeoutId = setTimeout(() => {
        future.dispose();
        reject(new Error(`Execution timeout after ${EXECUTION_TIMEOUT}ms`));
      }, EXECUTION_TIMEOUT);

      // Handle output
      future.onIOPub = (msg) => {
        const msgType = msg.header.msg_type;

        if (msgType === 'stream') {
          const content = msg.content as any;
          output += content.text;
        } else if (msgType === 'execute_result' || msgType === 'display_data') {
          const content = msg.content as any;
          if (content.data && content.data['text/plain']) {
            output += content.data['text/plain'];
          }
        } else if (msgType === 'error') {
          const content = msg.content as any;
          error = {
            ename: content.ename,
            evalue: content.evalue,
            traceback: content.traceback,
          };
        }
      };

      // Handle completion
      future.done.then((reply) => {
        clearTimeout(timeoutId);
        const executionTime = Date.now() - startTime;

        if (reply.content.status === 'ok') {
          resolve({
            success: true,
            output: output.trim(),
            executionTime,
          });
        } else {
          resolve({
            success: false,
            output: output.trim(),
            error,
            executionTime,
          });
        }
      }).catch((err) => {
        clearTimeout(timeoutId);
        reject(err);
      });
    });
  }

  /**
   * Get variable value from kernel
   */
  async getVariable(variableName: string): Promise<any> {
    const code = `
import json
try:
    print(json.dumps(${variableName}))
except Exception as e:
    print(json.dumps({"error": str(e)}))
`;

    const result = await this.execute(code);
    
    if (!result.success || !result.output) {
      throw new Error(`Failed to get variable ${variableName}`);
    }

    try {
      return JSON.parse(result.output);
    } catch (error) {
      throw new Error(`Failed to parse variable ${variableName}: ${result.output}`);
    }
  }

  /**
   * Restart the kernel
   */
  async restart(): Promise<void> {
    console.log('🔄 Restarting kernel...');
    
    if (this.kernel) {
      try {
        await this.kernel.restart();
        console.log('✅ Kernel restarted successfully');
      } catch (error) {
        console.error('❌ Failed to restart kernel:', error);
        // Try to create a new kernel
        await this.shutdown();
        await this.initialize();
      }
    } else {
      await this.initialize();
    }
  }

  /**
   * Shutdown the kernel
   */
  async shutdown(): Promise<void> {
    if (this.kernel) {
      console.log('🛑 Shutting down kernel...');
      try {
        await this.kernel.shutdown();
        this.kernel = null;
        console.log('✅ Kernel shut down successfully');
      } catch (error) {
        console.error('❌ Error shutting down kernel:', error);
        this.kernel = null;
      }
    }
  }

  /**
   * Check if kernel is ready
   */
  isReady(): boolean {
    return this.kernel !== null && !this.isInitializing;
  }

  /**
   * Get kernel status
   */
  getStatus(): string {
    if (!this.kernel) return 'not_initialized';
    return this.kernel.status;
  }
}

// Export singleton instance
export const kernelManager = new JupyterKernelManager();

// Initialize on module load
kernelManager.initialize().catch((error) => {
  console.error('Failed to initialize kernel on startup:', error);
});

// Cleanup on process exit
process.on('SIGINT', async () => {
  await kernelManager.shutdown();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await kernelManager.shutdown();
  process.exit(0);
});
