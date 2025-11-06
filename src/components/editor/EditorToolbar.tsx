import Button from '@/components/common/Button';

interface EditorToolbarProps {
  selectedLanguage: number;
  onLanguageChange: (language: number) => void;
  languages?: any[];
  theme: string;
  onThemeChange: (theme: 'vs-dark' | 'vs-light') => void;
  onFormat: () => void;
  onReset: () => void;
  onSettings: () => void;
  fontSize: number;
  isRunning: boolean;
  isSubmitting: boolean;
  onResetTemplate?: () => void; 
}

export default function EditorToolbar({
  selectedLanguage,
  onLanguageChange,
  languages,
  theme,
  onThemeChange,
  onFormat,
  onReset,
  onSettings,
  fontSize,
  isRunning,
  isSubmitting,
  onResetTemplate  // ← Added this line
}: EditorToolbarProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 rounded-t-lg">
      <div className="flex items-center space-x-4">
        {/* Language Selector */}
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Language:
          </label>
          <select
            value={selectedLanguage}
            onChange={(e) => onLanguageChange(Number(e.target.value))}
            className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            disabled={isRunning || isSubmitting}
          >
            {languages?.map((lang: any) => (
              <option key={lang.id} value={lang.id}>
                {lang.name} {lang.version && `(${lang.version})`}
              </option>
            ))}
          </select>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={() => onThemeChange(theme === 'vs-dark' ? 'vs-light' : 'vs-dark')}
          className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          title={`Switch to ${theme === 'vs-dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'vs-dark' ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>

        {/* Font Size Display */}
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {fontSize}px
        </div>
      </div>

      <div className="flex items-center space-x-2">
        {/* Format Button */}
        <Button
          onClick={onFormat}
          variant="ghost"
          size="sm"
          disabled={isRunning || isSubmitting}
          title="Format code (Alt + Shift + F)"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h8m-8 6h16" />
          </svg>
        </Button>

        {/* Reset Button */}
        <Button
          onClick={onReset}
          variant="ghost"
          size="sm"
          disabled={isRunning || isSubmitting}
          title="Clear code"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </Button>

        {/* Reset Template Button */}
        {onResetTemplate && (
          <Button
            onClick={onResetTemplate}
            variant="secondary"
            size="sm"
            disabled={isRunning || isSubmitting}
            title="Reset to problem template"
          >
            Reset Template
          </Button>
        )}

        {/* Settings Button */}
        <Button
          onClick={onSettings}
          variant="ghost"
          size="sm"
          title="Editor settings"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </Button>
      </div>
    </div>
  );
}
