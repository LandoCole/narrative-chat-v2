'use client';

import { useState } from 'react';

export default function TestPage() {
  const [message, setMessage] = useState('Show sales trends by region over time');
  const [file, setFile] = useState<File | null>(null);
  const [uploadedFileId, setUploadedFileId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string>('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      // Send session_id as query parameter (multer can't read body before processing)
      const response = await fetch('http://localhost:8000/upload?session_id=test-session-1', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.error) {
        setError(data.message);
      } else {
        setUploadedFileId(data.file_id);
        console.log('File uploaded:', data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'File upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('http://localhost:8000/thread/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_id: 'test-session-1',
          message,
          badges: [
            {
              id: 'badge-1',
              type: 'chart_type',
              label: 'Line Chart',
              value: 'line',
              prompt_injection: 'Create a line chart visualization.',
              removable: true,
            },
          ],
        }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.message);
      } else {
        setResult(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Phase 2 Test - Chart Generation</h1>

        {/* Test Form */}
        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <h2 className="text-xl font-semibold mb-4">Test Chart Generation</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Upload CSV File (Optional)
              </label>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                disabled={uploading}
                className="w-full p-3 border border-gray-300 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {uploading && (
                <p className="text-sm text-gray-600 mt-2">Uploading and inspecting file...</p>
              )}
              {uploadedFileId && (
                <p className="text-sm text-green-600 mt-2">
                  ✓ File uploaded: {file?.name} (ID: {uploadedFileId})
                </p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                If no file is uploaded, the test will use sample data (sales_data.csv)
              </p>
            </div>

            {/* User Prompt */}
            <div>
              <label className="block text-sm font-medium mb-2">
                User Prompt
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg"
                rows={3}
                placeholder="Enter your data visualization request..."
              />
            </div>

            <button
              type="submit"
              disabled={loading || uploading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Generating Chart...' : 'Generate Chart'}
            </button>
          </form>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-8">
            <h3 className="font-semibold text-red-800 mb-2">Error</h3>
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Results Display */}
        {result && (
          <div className="space-y-6">
            {/* Chart Info */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold mb-4">Chart Information</h2>
              <div className="space-y-2 text-sm">
                <p><strong>Thread ID:</strong> {result.thread_id}</p>
                <p><strong>Title:</strong> {result.title}</p>
                <p><strong>Chart Type:</strong> {result.chart_spec.mark}</p>
                <p><strong>Data Points:</strong> {result.data.length}</p>
                <p><strong>Execution Time:</strong> {result.metadata.execution_time}ms</p>
                <p><strong>Attempts:</strong> {result.metadata.attempts}</p>
              </div>
            </div>

            {/* Data Table */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold mb-4">Generated Data (First 10 rows)</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {Object.keys(result.data[0]).map((key) => (
                        <th
                          key={key}
                          className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase"
                        >
                          {key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {result.data.slice(0, 10).map((row: any, idx: number) => (
                      <tr key={idx}>
                        {Object.values(row).map((value: any, i: number) => (
                          <td key={i} className="px-4 py-2 text-sm text-gray-900">
                            {typeof value === 'number' ? value.toFixed(2) : String(value)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Python Code */}
            <details className="bg-white p-6 rounded-lg shadow">
              <summary className="text-xl font-semibold cursor-pointer">
                Python Code (Click to expand)
              </summary>
              <pre className="mt-4 p-4 bg-gray-900 text-gray-100 rounded overflow-x-auto text-sm">
                {result.python_code}
              </pre>
            </details>

            {/* Chart Spec */}
            <details className="bg-white p-6 rounded-lg shadow">
              <summary className="text-xl font-semibold cursor-pointer">
                Chart Specification (Click to expand)
              </summary>
              <pre className="mt-4 p-4 bg-gray-900 text-gray-100 rounded overflow-x-auto text-sm">
                {JSON.stringify(result.chart_spec, null, 2)}
              </pre>
            </details>

            {/* Metadata */}
            <details className="bg-white p-6 rounded-lg shadow">
              <summary className="text-xl font-semibold cursor-pointer">
                Metadata (Click to expand)
              </summary>
              <pre className="mt-4 p-4 bg-gray-900 text-gray-100 rounded overflow-x-auto text-sm">
                {JSON.stringify(result.metadata, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}
