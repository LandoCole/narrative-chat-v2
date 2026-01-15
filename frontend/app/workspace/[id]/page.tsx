'use client';

import { use } from 'react';
import { WorkspaceLayout } from '@/components/WorkspaceLayout';

export default function WorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  
  return <WorkspaceLayout threadId={id} />;
}
