'use client';

import { useState, useEffect, useCallback } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { 
  ArrowLeft,
  RefreshCw,
  Search,
  Filter,
  Download,
  MoreVertical,
  Trash2,
  Edit3,
  Copy,
  Plus,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Hash,
  Type,
  Calendar,
  ToggleLeft,
  Braces,
  Columns,
  Calculator,
  Wand2,
  GripVertical
} from 'lucide-react';
import { DataTable, ColumnDefinition } from './DataPane';

interface TableViewerProps {
  table: DataTable;
  threadId: string;
  onBack: () => void;
  onTableUpdate: (updates: Partial<DataTable>) => void;
  onRefresh: () => void;
}

interface TableRow {
  _id: string;
  [key: string]: any;
}

type SortDirection = 'asc' | 'desc' | null;

export function TableViewer({ table, threadId, onBack, onTableUpdate, onRefresh }: TableViewerProps) {
  const [rows, setRows] = useState<TableRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(50);
  const [totalRows, setTotalRows] = useState(table.row_count);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [editingCell, setEditingCell] = useState<{ rowId: string; column: string } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [showTransformModal, setShowTransformModal] = useState(false);
  const [selectedColumn, setSelectedColumn] = useState<ColumnDefinition | null>(null);

  useEffect(() => {
    fetchRows();
  }, [table.id, page, sortColumn, sortDirection]);

  const fetchRows = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
      });
      if (sortColumn) {
        params.append('sortBy', sortColumn);
        params.append('sortDir', sortDirection || 'asc');
      }
      if (searchQuery) {
        params.append('search', searchQuery);
      }

      const response = await fetch(
        `http://localhost:8000/api/tables/${table.id}/rows?${params}`
      );
      if (response.ok) {
        const data = await response.json();
        setRows(data.rows || []);
        setTotalRows(data.total || table.row_count);
      }
    } catch (error) {
      console.error('Error fetching rows:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else if (sortDirection === 'desc') {
        setSortColumn(null);
        setSortDirection(null);
      }
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const handleCellEdit = async (rowId: string, column: string, value: any) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/tables/${table.id}/rows/${rowId}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ [column]: value }),
        }
      );
      if (response.ok) {
        setRows(rows.map(row => 
          row._id === rowId ? { ...row, [column]: value } : row
        ));
      }
    } catch (error) {
      console.error('Error updating cell:', error);
    }
    setEditingCell(null);
  };

  const handleDeleteRow = async (rowId: string) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/tables/${table.id}/rows/${rowId}`,
        { method: 'DELETE' }
      );
      if (response.ok) {
        setRows(rows.filter(row => row._id !== rowId));
        setTotalRows(totalRows - 1);
      }
    } catch (error) {
      console.error('Error deleting row:', error);
    }
  };

  const handleRenameColumn = async (oldName: string, newName: string) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/tables/${table.id}/columns/${oldName}/rename`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ newName }),
        }
      );
      if (response.ok) {
        onRefresh();
      }
    } catch (error) {
      console.error('Error renaming column:', error);
    }
  };

  const handleRemoveDuplicates = async () => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/tables/${table.id}/remove-duplicates`,
        { method: 'POST' }
      );
      if (response.ok) {
        const data = await response.json();
        alert(`Removed ${data.removed} duplicate rows`);
        fetchRows();
        onRefresh();
      }
    } catch (error) {
      console.error('Error removing duplicates:', error);
    }
  };

  const handleDeleteColumn = async (columnName: string) => {
    if (!confirm(`Are you sure you want to delete column "${columnName}"?`)) return;
    try {
      const response = await fetch(
        `http://localhost:8000/api/tables/${table.id}/columns/${columnName}`,
        { method: 'DELETE' }
      );
      if (response.ok) {
        onRefresh();
      }
    } catch (error) {
      console.error('Error deleting column:', error);
    }
  };

  const getColumnIcon = (type: ColumnDefinition['type']) => {
    switch (type) {
      case 'number': return <Hash className="h-3 w-3 text-blue-500" />;
      case 'string': return <Type className="h-3 w-3 text-green-500" />;
      case 'date':
      case 'datetime': return <Calendar className="h-3 w-3 text-purple-500" />;
      case 'boolean': return <ToggleLeft className="h-3 w-3 text-orange-500" />;
      case 'json': return <Braces className="h-3 w-3 text-gray-500" />;
      default: return <Type className="h-3 w-3 text-gray-400" />;
    }
  };

  const totalPages = Math.ceil(totalRows / pageSize);

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="h-8"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <div className="h-6 w-px bg-gray-300" />
          <h2 className="font-semibold">{table.name}</h2>
          <span className="text-sm text-gray-500">
            {totalRows.toLocaleString()} rows • {table.columns.length} columns
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={fetchRows} className="h-8">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8">
                <Wand2 className="h-4 w-4 mr-1" />
                Transform
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Data Transformations</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleRemoveDuplicates}>
                <Copy className="h-4 w-4 mr-2" />
                Remove Duplicates
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowColumnModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Column
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowTransformModal(true)}>
                <Calculator className="h-4 w-4 mr-2" />
                Add Calculated Column
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" className="h-8">
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>
        </div>
      </div>

      {/* Search bar */}
      <div className="px-4 py-2 border-b flex items-center gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search data..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchRows()}
            className="pl-9 h-8"
          />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto min-h-0">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 bg-gray-50 z-10">
            <tr>
              <th className="w-10 px-2 py-2 border-b border-r bg-gray-100 text-left text-xs font-medium text-gray-500">
                #
              </th>
              {table.columns.map((column) => (
                <th
                  key={column.name}
                  className="px-3 py-2 border-b border-r bg-gray-50 text-left font-medium group min-w-[120px]"
                >
                  <div className="flex items-center justify-between">
                    <div 
                      className="flex items-center gap-2 cursor-pointer hover:text-blue-600"
                      onClick={() => handleSort(column.name)}
                    >
                      {getColumnIcon(column.type)}
                      <span className="truncate">{column.name}</span>
                      {sortColumn === column.name && (
                        sortDirection === 'asc' 
                          ? <ArrowUp className="h-3 w-3" />
                          : <ArrowDown className="h-3 w-3" />
                      )}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                        >
                          <MoreVertical className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => {
                          const newName = prompt('New column name:', column.name);
                          if (newName && newName !== column.name) {
                            handleRenameColumn(column.name, newName);
                          }
                        }}>
                          <Edit3 className="h-4 w-4 mr-2" />
                          Rename
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleSort(column.name)}>
                          <ArrowUpDown className="h-4 w-4 mr-2" />
                          Sort
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-red-600"
                          onClick={() => handleDeleteColumn(column.name)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete Column
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <div className="text-[10px] text-gray-400 uppercase mt-0.5">
                    {column.type}
                    {column.is_calculated && ' • calculated'}
                  </div>
                </th>
              ))}
              <th className="w-10 px-2 py-2 border-b bg-gray-50"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={table.columns.length + 2} className="text-center py-8 text-gray-500">
                  <RefreshCw className="h-5 w-5 mx-auto mb-2 animate-spin" />
                  Loading data...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={table.columns.length + 2} className="text-center py-8 text-gray-500">
                  No data found
                </td>
              </tr>
            ) : (
              rows.map((row, rowIndex) => (
                <tr key={row._id} className="hover:bg-blue-50/50 group">
                  <td className="px-2 py-1.5 border-b border-r bg-gray-50 text-xs text-gray-400 text-center">
                    {(page - 1) * pageSize + rowIndex + 1}
                  </td>
                  {table.columns.map((column) => (
                    <td
                      key={column.name}
                      className="px-3 py-1.5 border-b border-r cursor-pointer hover:bg-blue-50"
                      onDoubleClick={() => {
                        setEditingCell({ rowId: row._id, column: column.name });
                        setEditValue(String(row[column.name] ?? ''));
                      }}
                    >
                      {editingCell?.rowId === row._id && editingCell?.column === column.name ? (
                        <Input
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={() => handleCellEdit(row._id, column.name, editValue)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleCellEdit(row._id, column.name, editValue);
                            } else if (e.key === 'Escape') {
                              setEditingCell(null);
                            }
                          }}
                          autoFocus
                          className="h-6 text-sm"
                        />
                      ) : (
                        <span className="block truncate max-w-[200px]">
                          {row[column.name] === null || row[column.name] === undefined
                            ? <span className="text-gray-300 italic">null</span>
                            : String(row[column.name])
                          }
                        </span>
                      )}
                    </td>
                  ))}
                  <td className="px-2 py-1.5 border-b">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => handleDeleteRow(row._id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex-shrink-0 flex items-center justify-between px-4 py-2 border-t bg-gray-50">
        <div className="text-sm text-gray-500">
          Showing {((page - 1) * pageSize) + 1} - {Math.min(page * pageSize, totalRows)} of {totalRows.toLocaleString()}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="h-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="h-8"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Add Column Modal */}
      <Dialog open={showColumnModal} onOpenChange={setShowColumnModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Column</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Column Name</label>
              <Input placeholder="new_column" className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Data Type</label>
              <select className="w-full mt-1 h-9 px-3 border rounded-md">
                <option value="string">Text</option>
                <option value="number">Number</option>
                <option value="boolean">Boolean</option>
                <option value="date">Date</option>
                <option value="datetime">DateTime</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Default Value</label>
              <Input placeholder="(optional)" className="mt-1" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowColumnModal(false)}>
              Cancel
            </Button>
            <Button className="bg-black text-white">Add Column</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Calculated Column Modal */}
      <Dialog open={showTransformModal} onOpenChange={setShowTransformModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Calculated Column</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Column Name</label>
              <Input placeholder="calculated_column" className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Expression</label>
              <p className="text-xs text-gray-500 mb-2">
                Use Python/pandas syntax. Reference columns with col['column_name']
              </p>
              <textarea 
                className="w-full h-32 p-3 border rounded-md font-mono text-sm"
                placeholder="col['price'] * col['quantity']"
              />
            </div>
            <div className="bg-gray-50 p-3 rounded-md">
              <p className="text-xs font-medium text-gray-700 mb-2">Available Columns:</p>
              <div className="flex flex-wrap gap-1">
                {table.columns.map(col => (
                  <code 
                    key={col.name}
                    className="px-2 py-0.5 bg-white border rounded text-xs cursor-pointer hover:bg-blue-50"
                  >
                    {col.name}
                  </code>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTransformModal(false)}>
              Cancel
            </Button>
            <Button className="bg-black text-white">Create Column</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
