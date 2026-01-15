'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Palette } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function Home() {
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'connected' | 'error'>('loading');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    async function checkConnection() {
      try {
        const response = await fetch('http://localhost:8000/health');
        if (response.ok) {
          setStatus('connected');
        } else {
          setStatus('error');
          setError('Backend server is not responding');
        }
      } catch (err) {
        setStatus('error');
        setError('Cannot connect to backend server');
      }
    }
    
    checkConnection();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Image src="/logo-full.svg" alt="Narrative AI" width={280} height={56} priority />
          </div>
          <p className="text-xl text-muted-foreground">
            Transform your data into beautiful, interactive charts with AI
          </p>
        </div>

        {/* Quick Actions */}
        <div className="max-w-md mx-auto mb-12">
          <Card className="border border-gray-200 hover:border-gray-900 transition-colors cursor-pointer" onClick={async () => {
            // Open most recent thread or create new if none exist
            try {
              // First, get all projects
              const projectsRes = await fetch('http://localhost:8000/api/projects');
              const projectsData = await projectsRes.json();
              
              let projectId;
              let threadId;
              
              if (projectsData.projects && projectsData.projects.length > 0) {
                // Use most recent project (first in list, sorted by updated_at DESC)
                const project = projectsData.projects[0];
                projectId = project.id;
                console.log('Opening most recent project:', projectId);
                
                // Get project with threads
                const projectDetailRes = await fetch(`http://localhost:8000/api/projects/${projectId}`);
                const projectDetail = await projectDetailRes.json();
                
                if (projectDetail.project.threads && projectDetail.project.threads.length > 0) {
                  // Use most recent thread
                  threadId = projectDetail.project.threads[0].id;
                  console.log('Opening most recent thread:', threadId);
                } else {
                  // No threads in project, create one
                  const threadRes = await fetch(`http://localhost:8000/api/projects/${projectId}/threads`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ title: 'New Thread' })
                  });
                  const threadData = await threadRes.json();
                  threadId = threadData.thread.id;
                  console.log('Created new thread:', threadId);
                }
              } else {
                // No projects exist, create one
                const projectRes = await fetch('http://localhost:8000/api/projects', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ name: 'My First Project' })
                });
                const projectData = await projectRes.json();
                projectId = projectData.project.id;
                console.log('Created new project:', projectId);
                
                // Create a thread in the new project
                const threadRes = await fetch(`http://localhost:8000/api/projects/${projectId}/threads`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ title: 'New Thread' })
                });
                const threadData = await threadRes.json();
                threadId = threadData.thread.id;
                console.log('Created new thread:', threadId);
              }
              
              if (threadId) {
                router.push(`/workspace/${threadId}`);
              }
            } catch (error) {
              console.error('Error opening workspace:', error);
            }
          }}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gray-100 rounded-lg border border-gray-200">
                  <MessageSquare className="h-6 w-6 text-gray-900" />
                </div>
                <div>
                  <CardTitle>Start Analyzing</CardTitle>
                  <CardDescription>Create charts and analyze data with AI</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button className="w-full" size="lg">
                Launch Workspace →
              </Button>
            </CardContent>
          </Card>

          {/* Design Language Link */}
          <Link href="/design-language">
            <Card className="transition-colors cursor-pointer mt-4 border-dashed border-2 border-gray-300 hover:border-gray-900">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gray-100 rounded-lg border border-gray-200">
                    <Palette className="h-6 w-6 text-gray-900" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Design Language</CardTitle>
                    <CardDescription>Explore our design system and UI patterns</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>

        </div>

        {/* Connection Status */}
        {status === 'connected' && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                System Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center">
                <Badge className="bg-gray-900 text-white">Backend Connected</Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {error && (
          <Card className="mb-8 border-red-200">
            <CardHeader>
              <CardTitle className="text-red-600">Connection Error</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-600">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Features */}
        {status === 'connected' && (
          <Card>
            <CardHeader>
              <CardTitle>Features</CardTitle>
              <CardDescription>What you can do with Narrative AI</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">AI-Powered Charts</h3>
                  <p className="text-sm text-muted-foreground">
                    Describe your data in plain English and get beautiful, interactive charts instantly
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Real-Time Editing</h3>
                  <p className="text-sm text-muted-foreground">
                    Customize colors, labels, and styles with intuitive controls that update instantly
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Conversational Interface</h3>
                  <p className="text-sm text-muted-foreground">
                    Chat with AI to refine your charts, ask questions, and explore your data
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Multiple Chart Types</h3>
                  <p className="text-sm text-muted-foreground">
                    From basic bar charts to advanced visualizations
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
