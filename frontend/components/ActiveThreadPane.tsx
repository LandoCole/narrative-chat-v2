'use client';

import { useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChartArtifact } from './artifacts/ChartArtifact';
import { SlideEditorWithAPI } from './slides/SlideEditorWithAPI';
import { FileText, BarChart3, Table2, Lightbulb, LayoutGrid, Layers, Database, Palette } from 'lucide-react';
import { DataPane } from './data/DataPane';
import { DesignPane } from './design/DesignPane';

type ViewMode = 'data' | 'design' | 'artifacts' | 'slides';

interface Artifact {
  id: string;
  thread_id: string;
  type: 'chart' | 'table' | 'insight' | 'code';
  title: string;
  content: any; // Parsed JSON
  position: number;
  created_at: string;
}

interface ActiveThreadPaneProps {
  threadId?: string;
  refreshTrigger?: number; // Add trigger to force refresh
  onReferenceArtifact?: (artifactId: string, title: string) => void;
}

export function ActiveThreadPane({ threadId, refreshTrigger, onReferenceArtifact }: ActiveThreadPaneProps) {
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('data');

  useEffect(() => {
    if (threadId) {
      fetchArtifacts();
    } else {
      setArtifacts([]);
    }
  }, [threadId, refreshTrigger]); // Refresh when trigger changes

  const fetchArtifacts = async () => {
    if (!threadId) return;
    
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/api/threads/${threadId}/artifacts`);
      const data = await response.json();
      
      setArtifacts(data.artifacts || []);
    } catch (error) {
      console.error('Error fetching artifacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateArtifact = async (artifactId: string, newSpec: any) => {
    try {
      const response = await fetch(`http://localhost:8000/api/artifacts/${artifactId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newSpec }),
      });
      
      if (response.ok) {
        // Refresh artifacts to show updated version
        await fetchArtifacts();
      }
    } catch (error) {
      console.error('Error updating artifact:', error);
    }
  };

  const handleDeleteArtifact = async (artifactId: string) => {
    try {
      const response = await fetch(`http://localhost:8000/api/artifacts/${artifactId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        // Remove from local state
        setArtifacts(artifacts.filter(a => a.id !== artifactId));
      }
    } catch (error) {
      console.error('Error deleting artifact:', error);
    }
  };

  const renderArtifact = (artifact: Artifact) => {
    switch (artifact.type) {
      case 'chart':
        return (
          <ChartArtifact 
            spec={artifact.content} 
            artifactId={artifact.id}
            onReference={onReferenceArtifact}
            onUpdate={handleUpdateArtifact}
            onDelete={handleDeleteArtifact}
          />
        );
      
      case 'table':
        return (
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Table2 className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold">{artifact.title}</h3>
              </div>
              <div className="overflow-x-auto">
                {/* TODO: Render table */}
                <pre className="text-sm">{JSON.stringify(artifact.content, null, 2)}</pre>
              </div>
            </CardContent>
          </Card>
        );
      
      case 'insight':
        return (
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="h-5 w-5 text-yellow-600" />
                <h3 className="font-semibold">{artifact.title}</h3>
              </div>
              <p className="text-sm text-muted-foreground">{artifact.content.text}</p>
            </CardContent>
          </Card>
        );
      
      case 'code':
        return (
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="h-5 w-5 text-purple-600" />
                <h3 className="font-semibold">{artifact.title}</h3>
              </div>
              <pre className="p-4 bg-gray-900 text-gray-100 rounded text-sm overflow-x-auto">
                <code>{artifact.content.code}</code>
              </pre>
            </CardContent>
          </Card>
        );
      
      default:
        return null;
    }
  };

  if (!threadId) {
    return (
      <div className="h-full flex items-center justify-center bg-white">
        <div className="text-center">
          <BarChart3 className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-semibold mb-2">No Thread Selected</h3>
          <p className="text-muted-foreground">
            Select a thread from the sidebar or create a new one
          </p>
        </div>
      </div>
    );
  }

  // Render view mode toggle header
  const renderViewModeToggle = () => (
    <div className="flex items-center justify-between px-4 py-2 border-b bg-gray-50">
      <div className="flex items-center gap-1">
        <Button
          variant={viewMode === 'data' ? 'default' : 'ghost'}
          size="sm"
          className={`h-8 ${viewMode === 'data' ? 'bg-black text-white' : 'hover:bg-black/5'}`}
          onClick={() => setViewMode('data')}
        >
          <Database className="h-4 w-4 mr-1" />
          Data
        </Button>
        <Button
          variant={viewMode === 'design' ? 'default' : 'ghost'}
          size="sm"
          className={`h-8 ${viewMode === 'design' ? 'bg-black text-white' : 'hover:bg-black/5'}`}
          onClick={() => setViewMode('design')}
        >
          <Palette className="h-4 w-4 mr-1" />
          Design
        </Button>
        <Button
          variant={viewMode === 'artifacts' ? 'default' : 'ghost'}
          size="sm"
          className={`h-8 ${viewMode === 'artifacts' ? 'bg-black text-white' : 'hover:bg-black/5'}`}
          onClick={() => setViewMode('artifacts')}
        >
          <Layers className="h-4 w-4 mr-1" />
          Artifacts
        </Button>
        <Button
          variant={viewMode === 'slides' ? 'default' : 'ghost'}
          size="sm"
          className={`h-8 ${viewMode === 'slides' ? 'bg-black text-white' : 'hover:bg-black/5'}`}
          onClick={() => setViewMode('slides')}
        >
          <LayoutGrid className="h-4 w-4 mr-1" />
          Slides
        </Button>
      </div>
    </div>
  );

  // Render data view
  if (viewMode === 'data') {
    return (
      <div className="h-full flex flex-col bg-white">
        {renderViewModeToggle()}
        <div className="flex-1">
          <DataPane threadId={threadId} />
        </div>
      </div>
    );
  }

  // Render design view
  if (viewMode === 'design') {
    return (
      <div className="h-full flex flex-col bg-white">
        {renderViewModeToggle()}
        <div className="flex-1">
          <DesignPane threadId={threadId} />
        </div>
      </div>
    );
  }

  // Render slide editor view
  if (viewMode === 'slides') {
    return (
      <div className="h-full flex flex-col bg-white">
        {renderViewModeToggle()}
        
        {/* Slide editor */}
        <div className="flex-1">
          <SlideEditorWithAPI 
            threadId={threadId}
            artifacts={artifacts}
          />
        </div>
      </div>
    );
  }

  // Render artifacts view
  return (
    <div className="h-full flex flex-col bg-white">
      {renderViewModeToggle()}

      <ScrollArea className="flex-1">
        <div className="max-w-5xl mx-auto p-8">
          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading artifacts...</p>
            </div>
          ) : artifacts.length === 0 ? (
            <div className="text-center py-12">
              <BarChart3 className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No Artifacts Yet</h3>
              <p className="text-muted-foreground">
                Start chatting to create charts, tables, and insights
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {artifacts.map((artifact) => (
                <div key={artifact.id}>
                  {renderArtifact(artifact)}
                </div>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
