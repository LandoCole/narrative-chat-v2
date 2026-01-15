'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Plus, ChevronRight, ChevronDown, FolderOpen, MessageSquare, Home, Trash2, MoreVertical, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Project {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  threads?: Thread[];
}

interface Thread {
  id: string;
  project_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

interface ProjectsSidebarProps {
  activeThreadId?: string;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function ProjectsSidebar({ activeThreadId, collapsed = false, onToggleCollapse }: ProjectsSidebarProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/projects');
      const data = await response.json();
      setProjects(data.projects || []);
      
      // Auto-expand first project
      if (data.projects?.length > 0) {
        setExpandedProjects(new Set([data.projects[0].id]));
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const createProject = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'New Project' }),
      });
      const data = await response.json();
      
      if (data.project) {
        await fetchProjects();
      }
    } catch (error) {
      console.error('Error creating project:', error);
    }
  };

  const toggleProject = (projectId: string) => {
    const newExpanded = new Set(expandedProjects);
    if (newExpanded.has(projectId)) {
      newExpanded.delete(projectId);
    } else {
      newExpanded.add(projectId);
    }
    setExpandedProjects(newExpanded);
  };

  const createThread = async (projectId: string) => {
    try {
      const response = await fetch(`http://localhost:8000/api/projects/${projectId}/threads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Thread' }),
      });
      const data = await response.json();
      
      if (data.thread) {
        router.push(`/workspace/${data.thread.id}`);
      }
    } catch (error) {
      console.error('Error creating thread:', error);
    }
  };

  const deleteProject = async (projectId: string) => {
    if (!confirm('Are you sure you want to delete this project? All threads will be deleted.')) {
      return;
    }
    
    try {
      await fetch(`http://localhost:8000/api/projects/${projectId}`, {
        method: 'DELETE',
      });
      
      await fetchProjects();
      
      // If we're viewing a thread from this project, go home
      if (activeThreadId) {
        router.push('/');
      }
    } catch (error) {
      console.error('Error deleting project:', error);
    }
  };

  const deleteThread = async (threadId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm('Are you sure you want to delete this thread?')) {
      return;
    }
    
    try {
      await fetch(`http://localhost:8000/api/threads/${threadId}`, {
        method: 'DELETE',
      });
      
      await fetchProjects();
      
      // If we're viewing this thread, go home
      if (activeThreadId === threadId) {
        router.push('/');
      }
    } catch (error) {
      console.error('Error deleting thread:', error);
    }
  };

  // Collapsed state - show minimal bar
  if (collapsed) {
    return (
      <div className="h-full flex flex-col bg-gray-50 border-r w-10">
        <div className="flex flex-col items-center py-2 gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 hover:bg-black/5"
            onClick={onToggleCollapse}
            title="Expand projects panel"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </Button>
          <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium" title={`${projects.length} projects`}>
            {projects.length}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 hover:bg-black/5"
            onClick={createProject}
            title="New project"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50 border-r">
      {/* Header */}
      <div className="p-4 border-b bg-white">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Projects</h2>
          {onToggleCollapse && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 hover:bg-black/5"
              onClick={onToggleCollapse}
              title="Collapse projects panel"
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          )}
        </div>
        <Button
          onClick={createProject}
          size="sm"
          variant="outline"
          className="w-full border border-black text-black hover:bg-black/5"
        >
          <Plus className="h-4 w-4 mr-0" />
New Project
        </Button>
      </div>

      {/* Projects List */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {loading ? (
            <div className="p-4 text-sm text-muted-foreground text-center">
              Loading...
            </div>
          ) : projects.length === 0 ? (
            <div className="p-4 text-sm text-muted-foreground text-center">
              No projects yet
            </div>
          ) : (
            projects.map((project) => (
              <div key={project.id} className="mb-2">
                {/* Project Header */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleProject(project.id)}
                    className="flex-1 flex items-center gap-2 px-2 py-1.5 rounded hover:bg-black/5 text-sm font-medium transition-colors"
                  >
                    {expandedProjects.has(project.id) ? (
                      <ChevronDown className="h-4 w-4 text-black" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-black" />
                    )}
                    <FolderOpen className="h-4 w-4 text-black" />
                    <span className="flex-1 text-left truncate text-black">{project.name}</span>
                  </button>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 hover:bg-black/5">
                        <MoreVertical className="h-4 w-4 text-black" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => deleteProject(project.id)}
                        className="text-red-600 focus:text-red-600"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Project
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Threads */}
                {expandedProjects.has(project.id) && (
                  <div className="ml-6 mt-1 space-y-1">
                    {project.threads?.map((thread) => (
                      <div key={thread.id} className="flex items-center gap-1 group">
                        <button
                          onClick={() => router.push(`/workspace/${thread.id}`)}
                          className={`flex-1 flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors ${
                            activeThreadId === thread.id
                              ? 'bg-black/10 text-black font-medium'
                              : 'text-black hover:bg-black/5'
                          }`}
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span className="flex-1 text-left truncate">{thread.title}</span>
                        </button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 hover:bg-red-50"
                          onClick={(e) => deleteThread(thread.id, e)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-600" />
                        </Button>
                      </div>
                    )) || (
                      <div className="px-2 py-1 text-xs text-muted-foreground">
                        No threads
                      </div>
                    )}
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start h-7 text-xs hover:bg-black/5 text-black"
                      onClick={() => createThread(project.id)}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      New Thread
                    </Button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
