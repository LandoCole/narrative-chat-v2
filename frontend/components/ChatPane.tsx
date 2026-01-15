'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Send, Paperclip, User, Loader2, Wrench, Link2, PanelRightClose, PanelRightOpen } from 'lucide-react';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  thinking?: string;
  tool_calls?: any[];
  artifacts?: string[];
}

interface ChatPaneProps {
  threadId?: string;
  onMessageSent?: () => void;
  referencedArtifact?: { id: string; title: string } | null;
  onClearReference?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function ChatPane({ threadId, onMessageSent, referencedArtifact, onClearReference, collapsed = false, onToggleCollapse }: ChatPaneProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (threadId) {
      fetchMessages();
    } else {
      setMessages([]);
    }
  }, [threadId]);

  useEffect(() => {
    // Auto-scroll to bottom
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchMessages = async () => {
    if (!threadId) return;

    try {
      const response = await fetch(`http://localhost:8000/api/threads/${threadId}`);
      const data = await response.json();
      setMessages(data.messages || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleSend = async () => {
    if (!threadId || (!input.trim() && !file)) return;

    setSending(true);

    try {
      let fileIds: string[] = [];
      
      // Upload file first if exists
      if (file) {
        console.log('📎 Uploading file:', file.name, file.size, 'bytes');
        
        const formData = new FormData();
        formData.append('file', file);
        formData.append('thread_id', threadId);
        
        const uploadResponse = await fetch('http://localhost:8000/api/files/upload', {
          method: 'POST',
          body: formData,
        });
        
        console.log('Upload response status:', uploadResponse.status);
        const uploadData = await uploadResponse.json();
        console.log('Upload response data:', uploadData);
        
        if (uploadData.file) {
          fileIds.push(uploadData.file.id);
          console.log('✅ File uploaded with ID:', uploadData.file.id);
        } else if (uploadData.error) {
          console.error('❌ Upload error:', uploadData.message);
          alert('Failed to upload file: ' + uploadData.message);
          setSending(false);
          return;
        }
      }
      
      console.log('💬 Sending message with file IDs:', fileIds);
      
      // Prepare message with artifact reference if present
      let messageText = input || `I've uploaded a file: ${file?.name}`;
      if (referencedArtifact) {
        messageText = `[Artifact: ${referencedArtifact.title} (ID: ${referencedArtifact.id})] ${messageText}`;
      }
      
      // Call master agent via chat API
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          thread_id: threadId,
          message: messageText,
          file_ids: fileIds
        }),
      });

      const data = await response.json();
      
      if (data.error) {
        console.error('Chat error:', data.message);
      } else {
        console.log('Agent response:', data);
        
        // Show artifacts if any
        if (data.artifacts && data.artifacts.length > 0) {
          console.log('Created artifacts:', data.artifacts);
        }
      }

      // Refresh messages
      await fetchMessages();

      // Trigger artifacts refresh
      if (onMessageSent) {
        onMessageSent();
      }

      // Clear input and references
      setInput('');
      setFile(null);
      if (onClearReference) {
        onClearReference();
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // Collapsed state - show minimal bar
  if (collapsed) {
    return (
      <div className="h-full flex flex-col bg-gray-50 border-l w-10">
        <div className="flex flex-col items-center py-2 gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 hover:bg-black/5"
            onClick={onToggleCollapse}
            title="Expand chat panel"
          >
            <PanelRightOpen className="h-4 w-4" />
          </Button>
          <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center" title="Chat">
            <Image src="/logo-icon.svg" alt="Narrative" width={14} height={14} />
          </div>
          {messages.length > 0 && (
            <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium" title={`${messages.length} messages`}>
              {messages.length}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!threadId) {
    return (
      <div className="h-full flex flex-col bg-gray-50 border-l">
        {/* Header with collapse button */}
        <div className="p-4 border-b bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image src="/logo-icon.svg" alt="Narrative" width={20} height={20} />
              <h3 className="font-semibold">Chat</h3>
            </div>
            {onToggleCollapse && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 hover:bg-black/5"
                onClick={onToggleCollapse}
                title="Collapse chat panel"
              >
                <PanelRightClose className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center p-6">
            <Image src="/logo-icon.svg" alt="Narrative" width={48} height={48} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm text-muted-foreground">
              Select a thread to start chatting
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50 border-l">
      {/* Chat Header */}
      <div className="p-4 border-b bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image src="/logo-icon.svg" alt="Narrative" width={20} height={20} />
            <h3 className="font-semibold">Narrative Orchestrator</h3>
          </div>
          {onToggleCollapse && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 hover:bg-black/5"
              onClick={onToggleCollapse}
              title="Collapse chat panel"
            >
              <PanelRightClose className="h-4 w-4" />
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Ask me to analyze data or create visualizations
        </p>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1">
        <div ref={scrollRef} className="p-4 space-y-4">
          {messages.length === 0 && !sending && (
            <Card>
              <CardContent className="p-6 text-center">
                <Image src="/logo-icon.svg" alt="Narrative" width={48} height={48} className="mx-auto mb-3 opacity-50" />
                <p className="text-sm text-muted-foreground">
                  Start a conversation by uploading data or asking a question
                </p>
              </CardContent>
            </Card>
          )}

          {messages.map((message) => (
            <div key={message.id} className="space-y-2">
              {message.role === 'assistant' ? (
                // Assistant message - Markdown without bubble
                <div className="space-y-2">
                  <div className="prose prose-sm max-w-none">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                  
                  {/* Tool Calls */}
                  {message.tool_calls && message.tool_calls.length > 0 && (
                    <div className="space-y-1 mt-2">
                      {message.tool_calls.map((tool, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Wrench className="h-3 w-3" />
                          <span>Used tool: {tool.tool}</span>
                          {tool.success ? (
                            <Badge variant="secondary" className="h-4 text-xs">Success</Badge>
                          ) : (
                            <Badge variant="destructive" className="h-4 text-xs">Error</Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <p className="text-xs text-muted-foreground">
                    {formatTime(message.timestamp)}
                  </p>
                </div>
              ) : (
                // User message - White bubble with shadow on the right
                <div className="flex gap-3 justify-end">
                  <div className="max-w-[85%]">
                    <Card className="bg-white shadow-md">
                      <CardContent className="p-3">
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatTime(message.timestamp)}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                  <div className="flex-shrink-0 mt-1">
                    <div className="h-7 w-7 rounded-full bg-gray-200 flex items-center justify-center">
                      <User className="h-4 w-4 text-gray-600" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Sending Indicator */}
          {sending && (
            <div className="flex gap-3">
              <div className="flex-shrink-0 mt-1">
                <div className="h-7 w-7 rounded-full bg-blue-100 flex items-center justify-center">
                  <Image src="/logo-icon.svg" alt="Narrative" width={16} height={16} />
                </div>
              </div>
              <Card>
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">Thinking...</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 border-t bg-white">
        <div className="space-y-2">
          {/* Referenced Artifact Badge */}
          {referencedArtifact && (
            <div className="flex items-center gap-2 p-2 bg-purple-50 border border-purple-200 rounded text-sm">
              <Link2 className="h-4 w-4 text-purple-600" />
              <span className="flex-1 truncate text-purple-900">
                Referencing: <strong>{referencedArtifact.title}</strong>
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearReference}
                className="h-6 w-6 p-0 text-purple-600 hover:text-purple-900"
              >
                ×
              </Button>
            </div>
          )}

          {/* File Upload Badge */}
          {file && (
            <div className="flex items-center gap-2 p-2 bg-blue-50 rounded text-sm">
              <Paperclip className="h-4 w-4" />
              <span className="flex-1 truncate">{file.name}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setFile(null)}
                className="h-6 w-6 p-0"
              >
                ×
              </Button>
            </div>
          )}

          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              disabled={sending}
            >
              <Paperclip className="h-4 w-4" />
            </Button>

            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask me anything..."
              className="resize-none min-h-[60px]"
              disabled={sending}
            />

            <Button
              onClick={handleSend}
              disabled={(!input.trim() && !file) || sending}
              size="icon"
              className="h-[60px] w-[60px]"
            >
              {sending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
