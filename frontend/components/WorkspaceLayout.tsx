'use client';

import { useState, useEffect, useCallback } from 'react';
import { LeftNav } from './LeftNav';
import { ProjectsSidebar } from './ProjectsSidebar';
import { FilesPane } from './FilesPane';
import { ActiveThreadPane } from './ActiveThreadPane';
import { ChatPane } from './ChatPane';

interface WorkspaceLayoutProps {
  projectId?: string;
  threadId?: string;
}

export function WorkspaceLayout({ projectId, threadId }: WorkspaceLayoutProps) {
  const [activeView, setActiveView] = useState<'home' | 'projects' | 'files'>('projects');
  const [sidebarWidth, setSidebarWidth] = useState(250);
  const [chatWidth, setChatWidth] = useState(400);
  const [isResizing, setIsResizing] = useState<'sidebar' | 'chat' | null>(null);
  const [artifactsRefreshTrigger, setArtifactsRefreshTrigger] = useState(0);
  const [referencedArtifact, setReferencedArtifact] = useState<{id: string; title: string} | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [chatCollapsed, setChatCollapsed] = useState(false);
  
  const handleNewMessage = () => {
    // Trigger artifacts refresh when new message is sent
    setArtifactsRefreshTrigger(prev => prev + 1);
  };
  
  const handleReferenceArtifact = (artifactId: string, title: string) => {
    setReferencedArtifact({ id: artifactId, title });
  };

  const handleMouseDown = (pane: 'sidebar' | 'chat') => (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(pane);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing) return;

    if (isResizing === 'sidebar') {
      const newWidth = Math.max(200, Math.min(400, e.clientX));
      setSidebarWidth(newWidth);
    } else if (isResizing === 'chat') {
      const newWidth = Math.max(300, Math.min(600, window.innerWidth - e.clientX));
      setChatWidth(newWidth);
    }
  }, [isResizing]);

  const handleMouseUp = useCallback(() => {
    setIsResizing(null);
  }, []);

  // Add/remove mouse event listeners with useEffect
  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isResizing, handleMouseMove, handleMouseUp]);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Leftmost: Navigation Icons */}
      <LeftNav activeView={activeView} onViewChange={setActiveView} />

      {/* Left: Switchable Sidebar */}
      <div 
        style={{ width: sidebarCollapsed ? 40 : sidebarWidth }} 
        className="flex-shrink-0 transition-all duration-200"
      >
        {activeView === 'projects' && (
          <ProjectsSidebar 
            activeThreadId={threadId} 
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          />
        )}
        {activeView === 'files' && <FilesPane threadId={threadId} />}
      </div>

      {/* Resize Handle - Left */}
      {!sidebarCollapsed && (
        <div
          className="w-1 bg-gray-200 hover:bg-blue-500 cursor-col-resize transition-colors"
          onMouseDown={handleMouseDown('sidebar')}
        />
      )}

      {/* Center: Active Thread */}
      <div className="flex-1 min-w-0">
        <ActiveThreadPane 
          threadId={threadId} 
          refreshTrigger={artifactsRefreshTrigger}
          onReferenceArtifact={handleReferenceArtifact}
        />
      </div>

      {/* Resize Handle - Right */}
      {!chatCollapsed && (
        <div
          className="w-1 bg-gray-200 hover:bg-blue-500 cursor-col-resize transition-colors"
          onMouseDown={handleMouseDown('chat')}
        />
      )}

      {/* Right: Chat Pane */}
      <div 
        style={{ width: chatCollapsed ? 40 : chatWidth }} 
        className="flex-shrink-0 transition-all duration-200"
      >
        <ChatPane 
          threadId={threadId} 
          onMessageSent={handleNewMessage}
          referencedArtifact={referencedArtifact}
          onClearReference={() => setReferencedArtifact(null)}
          collapsed={chatCollapsed}
          onToggleCollapse={() => setChatCollapsed(!chatCollapsed)}
        />
      </div>
    </div>
  );
}
