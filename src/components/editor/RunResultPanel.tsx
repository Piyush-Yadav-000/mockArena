import { useState } from 'react';
import Button from '@/components/common/Button';

interface RunResultPanelProps {
  result: any;
  customInput: string;
  onCustomInputChange: (input: string) => void;
  onRunWithInput: (input: string) => void;
  isLoading: boolean;
}

export default function RunResultPanel({
  result,
  customInput,
  onCustomInputChange,
  onRunWithInput,
  isLoading
}: RunResultPanelProps) {
  const [activeTab, setActiveTab] = useState<'output' | 'input'>('output');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUCCESS': return 'text-green-600 bg-green-50 border-green-200';
      case 'COMPILE_ERROR': return 'text-red-600 bg-red-50 border-red-200';
      case 'RUNTIME_ERROR': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'TIME_LIMIT_EXCEEDED': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'MEMORY_LIMIT_EXCEEDED': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'COMPILE_ERROR':
      case 'RUNTIME_ERROR':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-6">
          <button
            onClick={() => setActiveTab('output')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'output'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Execution Result
          </button>
          <button
            onClick={() => setActiveTab('input')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'input'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Custom Input
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'output' ? (
        <div className="space-y-4">
          {result ? (
            <>
              {/* Status Badge */}
              <div className={`inline-flex items-center space-x-2 px-3 py-2 rounded-lg border ${getStatusColor(result.status)}`}>
                {getStatusIcon(result.status)}
                <span className="font-medium text-sm">
                  {result.status === 'SUCCESS' ? 'Execution Successful' : result.status.replace(/_/g, ' ')}
                </span>
              </div>

              {/* Performance Metrics */}
              {result.status === 'SUCCESS' && (
                <div className="flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400">
                  {result.runtimeMs && (
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Runtime: {result.runtimeMs}ms</span>
                    </div>
                  )}
                  {result.memoryKb && (
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                      </svg>
                      <span>Memory: {(result.memoryKb / 1024).toFixed(1)}MB</span>
                    </div>
                  )}
                </div>
              )}

              {/* Output */}
              {result.stdout && (
                <div>
                  <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Output:</h4>
                  <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg text-sm overflow-x-auto max-h-64 border font-mono">
                    {result.stdout}
                  </pre>
                </div>
              )}

              {/* Error Output */}
              {result.stderr && (
                <div>
                  <h4 className="font-medium text-red-700 dark:text-red-300 mb-2">Error Output:</h4>
                  <pre className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-lg text-sm overflow-x-auto max-h-64 text-red-800 dark:text-red-200 font-mono">
                    {result.stderr}
                  </pre>
                </div>
              )}

              {/* Compilation Output */}
              {result.compileOutput && (
                <div>
                  <h4 className="font-medium text-red-700 dark:text-red-300 mb-2">Compilation Error:</h4>
                  <pre className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-lg text-sm overflow-x-auto max-h-64 text-red-800 dark:text-red-200 font-mono">
                    {result.compileOutput}
                  </pre>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <p>Run your code to see the results here</p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Custom Input
            </label>
            <textarea
              value={customInput}
              onChange={(e) => onCustomInputChange(e.target.value)}
              placeholder="Enter test input here..."
              className="w-full h-32 p-3 border border-gray-300 dark:border-gray-600 rounded-lg font-mono text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Provide input exactly as your program expects it
            </p>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={() => onRunWithInput(customInput)}
              isLoading={isLoading}
              disabled={isLoading}
            >
              {isLoading ? 'Running...' : 'Run with Input'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
