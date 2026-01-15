'use client';

import { useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { FileText, Download, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface File {
  id: string;
  filename: string;
  filepath: string;
  mime_type: string;
  size: number;
  created_at: string;
}

interface FilesPaneProps {
  threadId?: string;
}

export function FilesPane({ threadId }: FilesPaneProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (threadId) {
      fetchFiles();
    }
  }, [threadId]);

  const fetchFiles = async () => {
    if (!threadId) return;
    
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/api/threads/${threadId}/files`);
      const data = await response.json();
      setFiles(data.files || []);
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  if (!threadId) {
    return (
      <div className="h-full flex flex-col bg-gray-50 border-r">
        <div className="p-4 border-b bg-white">
          <h2 className="font-semibold text-lg">Files</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Thread files and uploads
          </p>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Select a thread to view files
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50 border-r">
      {/* Header */}
      <div className="p-4 border-b bg-white">
        <h2 className="font-semibold text-lg">Files</h2>
        <p className="text-xs text-muted-foreground mt-1">
          {files.length} file{files.length !== 1 ? 's' : ''} in this thread
        </p>
      </div>

      {/* Files List */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {loading ? (
            <div className="text-center py-8 text-sm text-muted-foreground">
              Loading files...
            </div>
          ) : files.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                No files uploaded yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Upload files in the chat to analyze data
              </p>
            </div>
          ) : (
            files.map((file) => (
              <Card key={file.id} className="hover:bg-gray-50 transition-colors">
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {file.filename}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <span>{formatFileSize(file.size)}</span>
                        <span>•</span>
                        <span>{formatDate(file.created_at)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 truncate">
                        {file.mime_type}
                      </p>
                    </div>

                    <div className="flex-shrink-0 flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        title="Download"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-red-600 hover:text-red-700"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
