'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { 
  Upload, 
  FileSpreadsheet, 
  Wand2, 
  Settings,
  Check,
  X,
  Loader2,
  FileText,
  Table2,
  AlertCircle
} from 'lucide-react';

interface DataImportModalProps {
  threadId: string;
  onClose: () => void;
  onImportComplete: () => void;
}

type ImportMode = 'manual' | 'ai';
type ImportStep = 'upload' | 'configure' | 'preview' | 'importing';

interface FilePreview {
  fileName: string;
  fileSize: number;
  sheets: SheetPreview[];
}

interface SheetPreview {
  name: string;
  columns: string[];
  sampleRows: any[][];
  rowCount: number;
  suggestedTypes: { [column: string]: string };
  promoteHeaders: boolean;
}

export function DataImportModal({ threadId, onClose, onImportComplete }: DataImportModalProps) {
  const [importMode, setImportMode] = useState<ImportMode | null>(null);
  const [step, setStep] = useState<ImportStep>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<FilePreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setError(null);
    setLoading(true);

    try {
      // Upload file for preview
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('threadId', threadId);
      formData.append('previewOnly', 'true');

      const response = await fetch('http://localhost:8000/api/data/preview', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to preview file');
      }

      const preview = await response.json();
      setFilePreview(preview);

      if (importMode === 'ai') {
        // Get AI analysis
        await analyzeWithAI(selectedFile);
      }

      setStep('configure');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process file');
    } finally {
      setLoading(false);
    }
  };

  const analyzeWithAI = async (fileToAnalyze: File) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', fileToAnalyze);
      formData.append('threadId', threadId);

      const response = await fetch('http://localhost:8000/api/data/analyze', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const analysis = await response.json();
        setAiAnalysis(analysis);
      }
    } catch (err) {
      console.error('AI analysis failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (!file) return;

    setStep('importing');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('threadId', threadId);
      formData.append('mode', importMode || 'manual');
      
      if (filePreview) {
        formData.append('config', JSON.stringify({
          sheets: filePreview.sheets.map(sheet => ({
            name: sheet.name,
            promoteHeaders: sheet.promoteHeaders,
            columnTypes: sheet.suggestedTypes,
          })),
        }));
      }

      if (aiAnalysis) {
        formData.append('aiConfig', JSON.stringify(aiAnalysis));
      }

      const response = await fetch('http://localhost:8000/api/data/import', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Import failed');
      }

      onImportComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed');
      setStep('configure');
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Import Data
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-auto py-4">
          {/* Step 1: Choose import mode */}
          {step === 'upload' && !importMode && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Choose how you want to import your data:
              </p>
              <div className="grid grid-cols-2 gap-4">
                <button
                  className="p-6 border-2 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
                  onClick={() => setImportMode('manual')}
                >
                  <Settings className="h-8 w-8 text-gray-600 mb-3" />
                  <h3 className="font-semibold mb-1">Manual Import</h3>
                  <p className="text-sm text-gray-500">
                    Configure column types, headers, and table structure yourself
                  </p>
                </button>
                <button
                  className="p-6 border-2 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all text-left"
                  onClick={() => setImportMode('ai')}
                >
                  <Wand2 className="h-8 w-8 text-purple-600 mb-3" />
                  <h3 className="font-semibold mb-1">AI Import</h3>
                  <p className="text-sm text-gray-500">
                    Let AI analyze your file and automatically configure the best structure
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Upload file */}
          {step === 'upload' && importMode && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setImportMode(null)}
                >
                  ← Back
                </Button>
                <span className="text-sm text-gray-500">
                  {importMode === 'ai' ? 'AI Import' : 'Manual Import'}
                </span>
              </div>

              <div
                className="border-2 border-dashed rounded-lg p-12 text-center hover:border-blue-400 hover:bg-blue-50/50 transition-all cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls,.json"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <FileSpreadsheet className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-lg font-medium mb-2">
                  Drop your file here or click to browse
                </p>
                <p className="text-sm text-gray-500">
                  Supports CSV, Excel (.xlsx, .xls), and JSON files
                </p>
              </div>

              {loading && (
                <div className="flex items-center justify-center gap-2 py-4">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Processing file...</span>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg">
                  <AlertCircle className="h-5 w-5" />
                  {error}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Configure import */}
          {step === 'configure' && filePreview && (
            <div className="space-y-4">
              {/* File info */}
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <FileText className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="font-medium">{filePreview.fileName}</p>
                  <p className="text-sm text-gray-500">
                    {formatFileSize(filePreview.fileSize)} • {filePreview.sheets.length} sheet(s)
                  </p>
                </div>
              </div>

              {/* AI Analysis results */}
              {importMode === 'ai' && aiAnalysis && (
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Wand2 className="h-5 w-5 text-purple-600" />
                    <span className="font-medium text-purple-900">AI Analysis</span>
                  </div>
                  <p className="text-sm text-purple-800 mb-3">
                    {aiAnalysis.summary || 'AI has analyzed your file and configured optimal settings.'}
                  </p>
                  <div className="space-y-2">
                    {aiAnalysis.recommendations?.map((rec: string, i: number) => (
                      <div key={i} className="flex items-start gap-2 text-sm text-purple-700">
                        <Check className="h-4 w-4 mt-0.5 text-purple-600" />
                        {rec}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sheets configuration */}
              <div className="space-y-4">
                <h3 className="font-medium">Tables to Create</h3>
                {filePreview.sheets.map((sheet, index) => (
                  <div key={sheet.name} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Table2 className="h-5 w-5 text-gray-600" />
                        <Input
                          value={sheet.name}
                          onChange={(e) => {
                            const newSheets = [...filePreview.sheets];
                            newSheets[index].name = e.target.value;
                            setFilePreview({ ...filePreview, sheets: newSheets });
                          }}
                          className="h-8 w-48"
                        />
                      </div>
                      <span className="text-sm text-gray-500">
                        {sheet.rowCount.toLocaleString()} rows
                      </span>
                    </div>

                    {/* Column preview */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border-collapse">
                        <thead>
                          <tr className="bg-gray-50">
                            {sheet.columns.map((col) => (
                              <th key={col} className="px-3 py-2 border text-left font-medium">
                                <div className="flex flex-col gap-1">
                                  <span>{col}</span>
                                  <select
                                    value={sheet.suggestedTypes[col] || 'string'}
                                    onChange={(e) => {
                                      const newSheets = [...filePreview.sheets];
                                      newSheets[index].suggestedTypes[col] = e.target.value;
                                      setFilePreview({ ...filePreview, sheets: newSheets });
                                    }}
                                    className="text-xs h-6 border rounded"
                                  >
                                    <option value="string">Text</option>
                                    <option value="number">Number</option>
                                    <option value="boolean">Boolean</option>
                                    <option value="date">Date</option>
                                    <option value="datetime">DateTime</option>
                                  </select>
                                </div>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sheet.sampleRows.slice(0, 3).map((row, rowIndex) => (
                            <tr key={rowIndex}>
                              {row.map((cell, cellIndex) => (
                                <td key={cellIndex} className="px-3 py-1.5 border text-gray-600 truncate max-w-[150px]">
                                  {String(cell ?? '')}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Options */}
                    <div className="mt-3 flex items-center gap-4">
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={sheet.promoteHeaders}
                          onChange={(e) => {
                            const newSheets = [...filePreview.sheets];
                            newSheets[index].promoteHeaders = e.target.checked;
                            setFilePreview({ ...filePreview, sheets: newSheets });
                          }}
                          className="rounded"
                        />
                        First row contains headers
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Importing */}
          {step === 'importing' && (
            <div className="text-center py-12">
              <Loader2 className="h-12 w-12 mx-auto mb-4 animate-spin text-blue-600" />
              <h3 className="text-lg font-semibold mb-2">Importing Data...</h3>
              <p className="text-gray-500">
                This may take a moment for large files
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          {step === 'configure' && (
            <Button 
              onClick={handleImport} 
              disabled={loading}
              className="bg-black text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Import Data
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
