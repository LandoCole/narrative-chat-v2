'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { 
  GitBranch, 
  Plus, 
  Trash2,
  ArrowRight,
  Link2
} from 'lucide-react';
import { DataTable, TableRelationship } from './DataPane';

interface RelationshipsViewProps {
  tables: DataTable[];
  relationships: TableRelationship[];
  threadId: string;
  onRelationshipsChange: () => void;
}

export function RelationshipsView({ 
  tables, 
  relationships, 
  threadId, 
  onRelationshipsChange 
}: RelationshipsViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newRelationship, setNewRelationship] = useState({
    fromTable: '',
    fromColumn: '',
    toTable: '',
    toColumn: '',
    type: 'one-to-many' as TableRelationship['relationship_type'],
  });

  const handleAddRelationship = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/threads/${threadId}/relationships`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from_table: newRelationship.fromTable,
          from_column: newRelationship.fromColumn,
          to_table: newRelationship.toTable,
          to_column: newRelationship.toColumn,
          relationship_type: newRelationship.type,
        }),
      });

      if (response.ok) {
        setShowAddModal(false);
        setNewRelationship({
          fromTable: '',
          fromColumn: '',
          toTable: '',
          toColumn: '',
          type: 'one-to-many',
        });
        onRelationshipsChange();
      }
    } catch (error) {
      console.error('Error adding relationship:', error);
    }
  };

  const handleDeleteRelationship = async (relationshipId: string) => {
    if (!confirm('Are you sure you want to delete this relationship?')) return;
    
    try {
      const response = await fetch(`http://localhost:8000/api/relationships/${relationshipId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        onRelationshipsChange();
      }
    } catch (error) {
      console.error('Error deleting relationship:', error);
    }
  };

  const getTableColumns = (tableName: string) => {
    const table = tables.find(t => t.name === tableName);
    return table?.columns || [];
  };

  const getRelationshipLabel = (type: TableRelationship['relationship_type']) => {
    switch (type) {
      case 'one-to-one': return '1:1';
      case 'one-to-many': return '1:N';
      case 'many-to-many': return 'N:N';
    }
  };

  return (
    <div className="flex-1 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <GitBranch className="h-5 w-5 text-gray-600" />
          <h3 className="font-medium">Table Relationships</h3>
          <span className="text-sm text-gray-500">
            ({relationships.length} relationship{relationships.length !== 1 ? 's' : ''})
          </span>
        </div>
        <Button
          size="sm"
          onClick={() => setShowAddModal(true)}
          className="h-8 bg-black text-white"
          disabled={tables.length < 2}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Relationship
        </Button>
      </div>

      {/* Relationships list */}
      {relationships.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          <Link2 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-700 mb-2">No Relationships Defined</h3>
          <p className="text-gray-500 mb-4 max-w-md mx-auto">
            Define relationships between tables to enable joins and cross-table analysis
          </p>
          {tables.length >= 2 ? (
            <Button onClick={() => setShowAddModal(true)} className="bg-black text-white">
              <Plus className="h-4 w-4 mr-2" />
              Create First Relationship
            </Button>
          ) : (
            <p className="text-sm text-gray-400">
              Import at least 2 tables to create relationships
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {relationships.map((rel) => (
            <div 
              key={rel.id}
              className="flex items-center justify-between p-4 bg-white rounded-lg border hover:shadow-sm transition-shadow"
            >
              <div className="flex items-center gap-4">
                {/* From table */}
                <div className="text-center">
                  <div className="px-3 py-2 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="font-medium text-blue-900">{rel.from_table}</p>
                    <p className="text-xs text-blue-600">{rel.from_column}</p>
                  </div>
                </div>

                {/* Relationship indicator */}
                <div className="flex items-center gap-2">
                  <div className="h-px w-8 bg-gray-300" />
                  <div className="px-2 py-1 bg-gray-100 rounded text-xs font-medium text-gray-600">
                    {getRelationshipLabel(rel.relationship_type)}
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-400" />
                  <div className="h-px w-8 bg-gray-300" />
                </div>

                {/* To table */}
                <div className="text-center">
                  <div className="px-3 py-2 bg-green-50 rounded-lg border border-green-200">
                    <p className="font-medium text-green-900">{rel.to_table}</p>
                    <p className="text-xs text-green-600">{rel.to_column}</p>
                  </div>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                onClick={() => handleDeleteRelationship(rel.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Add Relationship Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Table Relationship</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* From table */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">From Table</label>
                <select
                  value={newRelationship.fromTable}
                  onChange={(e) => setNewRelationship({
                    ...newRelationship,
                    fromTable: e.target.value,
                    fromColumn: '',
                  })}
                  className="w-full mt-1 h-9 px-3 border rounded-md"
                >
                  <option value="">Select table...</option>
                  {tables.map(table => (
                    <option key={table.id} value={table.name}>{table.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Column</label>
                <select
                  value={newRelationship.fromColumn}
                  onChange={(e) => setNewRelationship({
                    ...newRelationship,
                    fromColumn: e.target.value,
                  })}
                  className="w-full mt-1 h-9 px-3 border rounded-md"
                  disabled={!newRelationship.fromTable}
                >
                  <option value="">Select column...</option>
                  {getTableColumns(newRelationship.fromTable).map(col => (
                    <option key={col.name} value={col.name}>{col.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Relationship type */}
            <div>
              <label className="text-sm font-medium">Relationship Type</label>
              <select
                value={newRelationship.type}
                onChange={(e) => setNewRelationship({
                  ...newRelationship,
                  type: e.target.value as TableRelationship['relationship_type'],
                })}
                className="w-full mt-1 h-9 px-3 border rounded-md"
              >
                <option value="one-to-one">One to One (1:1)</option>
                <option value="one-to-many">One to Many (1:N)</option>
                <option value="many-to-many">Many to Many (N:N)</option>
              </select>
            </div>

            {/* To table */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">To Table</label>
                <select
                  value={newRelationship.toTable}
                  onChange={(e) => setNewRelationship({
                    ...newRelationship,
                    toTable: e.target.value,
                    toColumn: '',
                  })}
                  className="w-full mt-1 h-9 px-3 border rounded-md"
                >
                  <option value="">Select table...</option>
                  {tables.filter(t => t.name !== newRelationship.fromTable).map(table => (
                    <option key={table.id} value={table.name}>{table.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Column</label>
                <select
                  value={newRelationship.toColumn}
                  onChange={(e) => setNewRelationship({
                    ...newRelationship,
                    toColumn: e.target.value,
                  })}
                  className="w-full mt-1 h-9 px-3 border rounded-md"
                  disabled={!newRelationship.toTable}
                >
                  <option value="">Select column...</option>
                  {getTableColumns(newRelationship.toTable).map(col => (
                    <option key={col.name} value={col.name}>{col.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleAddRelationship}
              disabled={!newRelationship.fromTable || !newRelationship.fromColumn || 
                       !newRelationship.toTable || !newRelationship.toColumn}
              className="bg-black text-white"
            >
              Create Relationship
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
