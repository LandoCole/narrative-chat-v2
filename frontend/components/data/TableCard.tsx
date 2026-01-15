'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { 
  Table2, 
  MoreVertical, 
  Trash2, 
  Edit3, 
  Copy,
  Hash,
  Type,
  Calendar,
  ToggleLeft,
  Braces
} from 'lucide-react';
import { DataTable, ColumnDefinition } from './DataPane';

interface TableCardProps {
  table: DataTable;
  onClick: () => void;
  onDelete: () => void;
}

function getColumnIcon(type: ColumnDefinition['type']) {
  switch (type) {
    case 'number':
      return <Hash className="h-3 w-3 text-blue-500" />;
    case 'string':
      return <Type className="h-3 w-3 text-green-500" />;
    case 'date':
    case 'datetime':
      return <Calendar className="h-3 w-3 text-purple-500" />;
    case 'boolean':
      return <ToggleLeft className="h-3 w-3 text-orange-500" />;
    case 'json':
      return <Braces className="h-3 w-3 text-gray-500" />;
    default:
      return <Type className="h-3 w-3 text-gray-400" />;
  }
}

export function TableCard({ table, onClick, onDelete }: TableCardProps) {
  const formatRowCount = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <Card 
      className="group cursor-pointer hover:shadow-md transition-all hover:border-gray-300"
      onClick={onClick}
    >
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Table2 className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">{table.name}</h3>
              <p className="text-xs text-gray-500">
                {formatRowCount(table.row_count)} rows • {table.columns.length} columns
              </p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
              <DropdownMenuItem>
                <Edit3 className="h-4 w-4 mr-2" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy className="h-4 w-4 mr-2" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-red-600"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Columns preview */}
        <div className="space-y-1">
          {table.columns.slice(0, 5).map((column) => (
            <div 
              key={column.name}
              className="flex items-center gap-2 text-xs text-gray-600 py-1 px-2 bg-gray-50 rounded"
            >
              {getColumnIcon(column.type)}
              <span className="truncate flex-1">{column.name}</span>
              <span className="text-gray-400 text-[10px] uppercase">{column.type}</span>
            </div>
          ))}
          {table.columns.length > 5 && (
            <div className="text-xs text-gray-400 py-1 px-2">
              +{table.columns.length - 5} more columns
            </div>
          )}
        </div>

        {/* Description */}
        {table.description && (
          <p className="text-xs text-gray-500 mt-3 line-clamp-2">
            {table.description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
