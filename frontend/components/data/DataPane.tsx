'use client';

import { useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { 
  Database, 
  Plus, 
  Upload, 
  Search,
  RefreshCw,
  GitBranch,
  MoreHorizontal
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { TableCard } from './TableCard';
import { TableViewer } from './TableViewer';
import { DataImportModal } from './DataImportModal';
import { RelationshipsView } from './RelationshipsView';

export interface DataTable {
  id: string;
  thread_id: string;
  name: string;
  description?: string;
  columns: ColumnDefinition[];
  row_count: number;
  created_at: string;
  updated_at: string;
}

export interface ColumnDefinition {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'datetime' | 'json';
  nullable: boolean;
  is_primary_key?: boolean;
  is_calculated?: boolean;
  expression?: string; // For calculated columns
}

export interface TableRelationship {
  id: string;
  from_table: string;
  from_column: string;
  to_table: string;
  to_column: string;
  relationship_type: 'one-to-one' | 'one-to-many' | 'many-to-many';
}

interface DataPaneProps {
  threadId: string;
}

type DataView = 'tables' | 'relationships';

export function DataPane({ threadId }: DataPaneProps) {
  const [tables, setTables] = useState<DataTable[]>([]);
  const [relationships, setRelationships] = useState<TableRelationship[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTable, setSelectedTable] = useState<DataTable | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [dataView, setDataView] = useState<DataView>('tables');

  useEffect(() => {
    if (threadId) {
      fetchTables();
      fetchRelationships();
    }
  }, [threadId]);

  const fetchTables = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/api/threads/${threadId}/tables`);
      if (response.ok) {
        const data = await response.json();
        setTables(data.tables || []);
      }
    } catch (error) {
      console.error('Error fetching tables:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRelationships = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/threads/${threadId}/relationships`);
      if (response.ok) {
        const data = await response.json();
        setRelationships(data.relationships || []);
      }
    } catch (error) {
      console.error('Error fetching relationships:', error);
    }
  };

  const handleTableUpdate = async (tableId: string, updates: Partial<DataTable>) => {
    try {
      const response = await fetch(`http://localhost:8000/api/tables/${tableId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (response.ok) {
        await fetchTables();
      }
    } catch (error) {
      console.error('Error updating table:', error);
    }
  };

  const handleTableDelete = async (tableId: string) => {
    if (!confirm('Are you sure you want to delete this table? This action cannot be undone.')) {
      return;
    }
    try {
      const response = await fetch(`http://localhost:8000/api/tables/${tableId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setTables(tables.filter(t => t.id !== tableId));
        if (selectedTable?.id === tableId) {
          setSelectedTable(null);
        }
      }
    } catch (error) {
      console.error('Error deleting table:', error);
    }
  };

  const handleImportComplete = () => {
    setShowImportModal(false);
    fetchTables();
  };

  const filteredTables = tables.filter(table =>
    table.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    table.columns.some(col => col.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // If a table is selected, show the table viewer
  if (selectedTable) {
    return (
      <TableViewer
        table={selectedTable}
        threadId={threadId}
        onBack={() => setSelectedTable(null)}
        onTableUpdate={(updates) => handleTableUpdate(selectedTable.id, updates)}
        onRefresh={fetchTables}
      />
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b">
        <div className="flex items-center gap-3">
          <Database className="h-5 w-5 text-gray-600" />
          <h2 className="font-semibold text-lg">Data</h2>
          <div className="flex items-center gap-1 ml-4">
            <Button
              variant={dataView === 'tables' ? 'default' : 'ghost'}
              size="sm"
              className={`h-7 ${dataView === 'tables' ? 'bg-black text-white' : 'hover:bg-black/5'}`}
              onClick={() => setDataView('tables')}
            >
              Tables
            </Button>
            <Button
              variant={dataView === 'relationships' ? 'default' : 'ghost'}
              size="sm"
              className={`h-7 ${dataView === 'relationships' ? 'bg-black text-white' : 'hover:bg-black/5'}`}
              onClick={() => setDataView('relationships')}
            >
              <GitBranch className="h-3 w-3 mr-1" />
              Relationships
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchTables}
            className="h-8"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={() => setShowImportModal(true)}
            className="h-8 bg-black text-white hover:bg-black/90"
          >
            <Upload className="h-4 w-4 mr-1" />
            Import Data
          </Button>
        </div>
      </div>

      {dataView === 'relationships' ? (
        <RelationshipsView
          tables={tables}
          relationships={relationships}
          threadId={threadId}
          onRelationshipsChange={fetchRelationships}
        />
      ) : (
        <>
          {/* Search bar */}
          <div className="px-4 py-3 bg-white border-b">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search tables and columns..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
          </div>

          {/* Tables grid */}
          <ScrollArea className="flex-1">
            <div className="p-4">
              {loading ? (
                <div className="text-center py-12">
                  <RefreshCw className="h-8 w-8 mx-auto mb-3 text-gray-400 animate-spin" />
                  <p className="text-gray-500">Loading tables...</p>
                </div>
              ) : filteredTables.length === 0 ? (
                <div className="text-center py-12">
                  <Database className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-semibold mb-2 text-gray-700">No Data Tables</h3>
                  <p className="text-gray-500 mb-4">
                    {searchQuery 
                      ? 'No tables match your search'
                      : 'Import data to get started with your analysis'
                    }
                  </p>
                  {!searchQuery && (
                    <Button
                      onClick={() => setShowImportModal(true)}
                      className="bg-black text-white hover:bg-black/90"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Import Your First Dataset
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredTables.map((table) => (
                    <TableCard
                      key={table.id}
                      table={table}
                      onClick={() => setSelectedTable(table)}
                      onDelete={() => handleTableDelete(table.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
        </>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <DataImportModal
          threadId={threadId}
          onClose={() => setShowImportModal(false)}
          onImportComplete={handleImportComplete}
        />
      )}
    </div>
  );
}
