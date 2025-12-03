'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function Home() {
  const [status, setStatus] = useState<'loading' | 'connected' | 'error'>('loading');
  const [charts, setCharts] = useState<string[]>([]);
  const [themes, setThemes] = useState<string[]>([]);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    async function checkConnection() {
      try {
        const [healthData, chartsData, themesData] = await Promise.all([
          api.health(),
          api.listCharts(),
          api.listThemes(),
        ]);
        
        setCharts(chartsData.chart_types);
        setThemes(themesData.themes);
        setStatus('connected');
      } catch (err) {
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Failed to connect to backend');
      }
    }

    checkConnection();
  }, []);

  return (
    <div className="min-h-screen bg-white text-black p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Narrative Data Scientist</h1>
        
        {/* Connection Status */}
        <div className="mb-8 p-6 border border-gray-200 rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Backend Connection</h2>
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${
              status === 'loading' ? 'bg-yellow-500' :
              status === 'connected' ? 'bg-green-500' :
              'bg-red-500'
            }`} />
            <span className="font-medium">
              {status === 'loading' ? 'Connecting...' :
               status === 'connected' ? 'Connected to backend' :
               'Connection failed'}
            </span>
          </div>
          {error && (
            <p className="mt-2 text-sm text-red-600">{error}</p>
          )}
        </div>

        {/* Phase 1 Status */}
        {status === 'connected' && (
          <>
            <div className="mb-8 p-6 border border-gray-200 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">Phase 1: Foundation ✅</h2>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Agent 1: Intent Parser</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Chart Type Resolver ({charts.length} charts)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Theme Resolver ({themes.length} themes)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Data Contracts (Zod schemas)</span>
                </div>
              </div>
            </div>

            {/* Available Charts */}
            <div className="mb-8 p-6 border border-gray-200 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">Available Chart Types</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {charts.map((chart) => (
                  <div key={chart} className="px-3 py-2 bg-gray-50 rounded text-sm font-mono">
                    {chart}
                  </div>
                ))}
              </div>
            </div>

            {/* Available Themes */}
            <div className="p-6 border border-gray-200 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">Available Themes</h2>
              <div className="flex flex-wrap gap-2">
                {themes.map((theme) => (
                  <div key={theme} className="px-4 py-2 bg-gray-50 rounded text-sm font-mono">
                    {theme}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Phase 2 Test */}
        {status === 'connected' && (
          <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">🧪 Phase 2 Testing</h2>
            <p className="mb-4 text-sm">
              Test the complete data pipeline: Intent parsing → Chart type resolution → Data transformation → Jupyter execution
            </p>
            <a
              href="/test"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Open Test Page →
            </a>
          </div>
        )}

        {/* Next Steps */}
        <div className="mt-8 p-6 bg-gray-50 rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Implementation Status</h2>
          <ul className="space-y-2 text-sm">
            <li>• ✅ Phase 1: Foundation (Complete)</li>
            <li>• ✅ Phase 2: Data Pipeline (Complete - Ready for testing)</li>
            <li>• ⏳ Phase 3: Chart Generation (Agent 3)</li>
            <li>• ⏳ Phase 4: Editing (Agent 4)</li>
            <li>• ⏳ Phase 5: Thread Management</li>
            <li>• ⏳ Phase 6: Polish & Export</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
