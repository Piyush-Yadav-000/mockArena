import { useState } from 'react';
import { useEditorStore } from '@/store/editorStore';
import Button from '@/components/common/Button';

interface EditorSettingsProps {
  onClose: () => void;
}

export default function EditorSettings({ onClose }: EditorSettingsProps) {
  const { 
    fontSize, 
    setFontSize, 
    tabSize, 
    setTabSize, 
    wordWrap, 
    setWordWrap,
    theme,
    setTheme
  } = useEditorStore();

  const [tempSettings, setTempSettings] = useState({
    fontSize,
    tabSize,
    wordWrap,
    theme
  });

  const handleSave = () => {
    setFontSize(tempSettings.fontSize);
    setTabSize(tempSettings.tabSize);
    setWordWrap(tempSettings.wordWrap);
    setTheme(tempSettings.theme);
    onClose();
  };

  const handleReset = () => {
    const defaultSettings = {
      fontSize: 14,
      tabSize: 4,
      wordWrap: false,
      theme: 'vs-dark' as const
    };
    setTempSettings(defaultSettings);
  };

  return (
    <div className="space-y-6">
      {/* Font Size */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Font Size: {tempSettings.fontSize}px
        </label>
        <input
          type="range"
          min="10"
          max="24"
          value={tempSettings.fontSize}
          onChange={(e) => setTempSettings(prev => ({ ...prev, fontSize: Number(e.target.value) }))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>10px</span>
          <span>24px</span>
        </div>
      </div>

      {/* Tab Size */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Tab Size
        </label>
        <select
          value={tempSettings.tabSize}
          onChange={(e) => setTempSettings(prev => ({ ...prev, tabSize: Number(e.target.value) }))}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value={2}>2 spaces</option>
          <option value={4}>4 spaces</option>
          <option value={8}>8 spaces</option>
        </select>
      </div>

      {/* Word Wrap */}
      <div>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={tempSettings.wordWrap}
            onChange={(e) => setTempSettings(prev => ({ ...prev, wordWrap: e.target.checked }))}
            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
          />
          <span className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Word Wrap
          </span>
        </label>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Wrap long lines to fit the editor width
        </p>
      </div>

      {/* Theme */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Theme
        </label>
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="radio"
              name="theme"
              value="vs-dark"
              checked={tempSettings.theme === 'vs-dark'}
              onChange={(e) => setTempSettings(prev => ({ ...prev, theme: e.target.value as any }))}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 focus:ring-2"
            />
            <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Dark Theme</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="theme"
              value="vs-light"
              checked={tempSettings.theme === 'vs-light'}
              onChange={(e) => setTempSettings(prev => ({ ...prev, theme: e.target.value as any }))}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 focus:ring-2"
            />
            <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Light Theme</span>
          </label>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button onClick={handleReset} variant="ghost" size="sm">
          Reset to Default
        </Button>
        <div className="flex items-center space-x-3">
          <Button onClick={onClose} variant="secondary">
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
