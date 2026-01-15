'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Filter, 
  ChevronDown, 
  ChevronUp, 
  X, 
  Plus,
  Check,
  Search
} from 'lucide-react';
import { FilterConfig } from '@/lib/slideTypes';

interface FilterDrawerProps {
  filters: FilterConfig[];
  onFiltersChange: (filters: FilterConfig[]) => void;
  availableColumns: string[];
  isOpen: boolean;
  onToggle: () => void;
}

export function FilterDrawer({
  filters,
  onFiltersChange,
  availableColumns,
  isOpen,
  onToggle,
}: FilterDrawerProps) {
  const [expandedFilters, setExpandedFilters] = useState<Set<string>>(new Set());

  // Toggle filter expansion
  const toggleFilterExpanded = useCallback((filterId: string) => {
    const newExpanded = new Set(expandedFilters);
    if (newExpanded.has(filterId)) {
      newExpanded.delete(filterId);
    } else {
      newExpanded.add(filterId);
    }
    setExpandedFilters(newExpanded);
  }, [expandedFilters]);

  // Add new filter
  const handleAddFilter = useCallback((column: string) => {
    const newFilter: FilterConfig = {
      id: `filter_${Date.now()}`,
      type: 'dropdown',
      column,
      label: column,
      values: [], // Would be populated from data
      selected: [],
      linkedElements: [],
    };
    onFiltersChange([...filters, newFilter]);
    setExpandedFilters(new Set([...expandedFilters, newFilter.id]));
  }, [filters, expandedFilters, onFiltersChange]);

  // Remove filter
  const handleRemoveFilter = useCallback((filterId: string) => {
    onFiltersChange(filters.filter(f => f.id !== filterId));
  }, [filters, onFiltersChange]);

  // Update filter selection
  const handleSelectionChange = useCallback((filterId: string, value: any, checked: boolean) => {
    onFiltersChange(filters.map(f => {
      if (f.id === filterId) {
        const newSelected = checked
          ? [...f.selected, value]
          : f.selected.filter(v => v !== value);
        return { ...f, selected: newSelected };
      }
      return f;
    }));
  }, [filters, onFiltersChange]);

  // Clear filter selection
  const handleClearFilter = useCallback((filterId: string) => {
    onFiltersChange(filters.map(f => {
      if (f.id === filterId) {
        return { ...f, selected: [] };
      }
      return f;
    }));
  }, [filters, onFiltersChange]);

  // Select all values
  const handleSelectAll = useCallback((filterId: string) => {
    onFiltersChange(filters.map(f => {
      if (f.id === filterId) {
        return { ...f, selected: [...f.values] };
      }
      return f;
    }));
  }, [filters, onFiltersChange]);

  // Get columns not yet used as filters
  const unusedColumns = availableColumns.filter(
    col => !filters.some(f => f.column === col)
  );

  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        className="fixed bottom-4 right-4 flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-lg border hover:bg-gray-50 transition-colors"
      >
        <Filter className="h-4 w-4" />
        <span className="text-sm font-medium">Filters</span>
        {filters.some(f => f.selected.length > 0) && (
          <span className="flex items-center justify-center w-5 h-5 text-xs bg-blue-500 text-white rounded-full">
            {filters.filter(f => f.selected.length > 0).length}
          </span>
        )}
        <ChevronUp className="h-4 w-4" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-50">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          <span className="font-medium">Filters</span>
          {filters.some(f => f.selected.length > 0) && (
            <span className="text-xs text-gray-500">
              ({filters.filter(f => f.selected.length > 0).length} active)
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {/* Add filter dropdown */}
          {unusedColumns.length > 0 && (
            <div className="relative group">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 hover:bg-black/5"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Filter
              </Button>
              <div className="absolute bottom-full right-0 mb-1 hidden group-hover:block bg-white border rounded-lg shadow-lg py-1 min-w-[150px]">
                {unusedColumns.map(col => (
                  <button
                    key={col}
                    className="w-full px-3 py-1.5 text-left text-sm hover:bg-gray-100"
                    onClick={() => handleAddFilter(col)}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 hover:bg-black/5"
            onClick={onToggle}
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Filter list */}
      <ScrollArea className="max-h-64">
        <div className="flex gap-4 p-4 overflow-x-auto">
          {filters.length === 0 ? (
            <div className="text-sm text-gray-500 py-4">
              No filters added. Click "Add Filter" to get started.
            </div>
          ) : (
            filters.map(filter => (
              <div
                key={filter.id}
                className="flex-shrink-0 w-64 bg-gray-50 rounded-lg border"
              >
                {/* Filter header */}
                <div className="flex items-center justify-between px-3 py-2 border-b bg-white rounded-t-lg">
                  <button
                    className="flex items-center gap-2 flex-1 text-left"
                    onClick={() => toggleFilterExpanded(filter.id)}
                  >
                    <span className="font-medium text-sm truncate">{filter.label}</span>
                    {filter.selected.length > 0 && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
                        {filter.selected.length}
                      </span>
                    )}
                  </button>
                  <div className="flex items-center gap-1">
                    {filter.selected.length > 0 && (
                      <button
                        className="p-1 hover:bg-gray-100 rounded text-gray-500"
                        onClick={() => handleClearFilter(filter.id)}
                        title="Clear selection"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                    <button
                      className="p-1 hover:bg-red-50 rounded text-red-500"
                      onClick={() => handleRemoveFilter(filter.id)}
                      title="Remove filter"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Filter values */}
                <div className="p-2 max-h-40 overflow-y-auto">
                  {/* Quick actions */}
                  <div className="flex items-center gap-2 mb-2 pb-2 border-b">
                    <button
                      className="text-xs text-blue-600 hover:underline"
                      onClick={() => handleSelectAll(filter.id)}
                    >
                      Select All
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                      className="text-xs text-blue-600 hover:underline"
                      onClick={() => handleClearFilter(filter.id)}
                    >
                      Clear
                    </button>
                  </div>

                  {/* Value checkboxes */}
                  {filter.values.length === 0 ? (
                    <div className="text-xs text-gray-400 py-2">
                      No values available
                    </div>
                  ) : (
                    filter.values.map((value, idx) => (
                      <label
                        key={idx}
                        className="flex items-center gap-2 px-2 py-1 hover:bg-white rounded cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={filter.selected.includes(value)}
                          onChange={(e) => handleSelectionChange(filter.id, value, e.target.checked)}
                          className="rounded border-gray-300"
                        />
                        <span className="text-sm truncate">{String(value)}</span>
                      </label>
                    ))
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
