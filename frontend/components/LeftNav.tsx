'use client';

import { Home, FolderTree, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface LeftNavProps {
  activeView: 'home' | 'projects' | 'files';
  onViewChange: (view: 'home' | 'projects' | 'files') => void;
}

export function LeftNav({ activeView, onViewChange }: LeftNavProps) {
  const router = useRouter();

  const navItems = [
    {
      id: 'home' as const,
      icon: Home,
      label: 'Home',
      onClick: () => {
        router.push('/');
      }
    },
    {
      id: 'projects' as const,
      icon: FolderTree,
      label: 'Projects',
      onClick: () => onViewChange('projects')
    },
    {
      id: 'files' as const,
      icon: FileText,
      label: 'Files',
      onClick: () => onViewChange('files')
    }
  ];

  return (
    <div className="w-16 bg-white border-r flex flex-col items-center py-4 gap-2">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;
        
        return (
          <button
            key={item.id}
            onClick={item.onClick}
            className={`
              w-12 h-12 rounded-lg flex items-center justify-center
              transition-all relative group
              ${isActive 
                ? 'bg-black/10 text-black' 
                : 'text-black hover:bg-gray-50'
              }
            `}
            title={item.label}
          >
            <Icon className="h-5 w-5 stroke-2" />
            
            {/* Tooltip */}
            <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
              {item.label}
            </div>
          </button>
        );
      })}
    </div>
  );
}
