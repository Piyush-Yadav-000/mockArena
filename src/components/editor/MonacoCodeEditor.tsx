import { useRef, useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import type { editor } from 'monaco-editor';
import { useEditorStore } from '@/store/editorStore';

interface MonacoCodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: string;
  theme?: 'vs-dark' | 'vs-light' | 'hc-black';
  readOnly?: boolean;
  height?: string;
  onMount?: (editor: editor.IStandaloneCodeEditor) => void;
}

// 🚀 FIXED: Language mapping
const languageMap: Record<string, string> = {
  '62': 'java',
  '71': 'python',
  '54': 'cpp',
  '63': 'javascript',
  '51': 'csharp',
  '50': 'c',
  '78': 'kotlin',
  '60': 'go',
  '72': 'ruby',
  '73': 'rust',
  // Add more mappings as needed
  'java': 'java',
  'python': 'python',
  'cpp': 'cpp',
  'javascript': 'javascript',
  'csharp': 'csharp',
  'c': 'c',
  'kotlin': 'kotlin',
  'go': 'go',
  'ruby': 'ruby',
  'rust': 'rust'
};

export default function MonacoCodeEditor({
  value,
  onChange,
  language,
  theme = 'vs-dark',
  readOnly = false,
  height = '500px',
  onMount
}: MonacoCodeEditorProps) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const [isEditorReady, setIsEditorReady] = useState(false);
  const [editorHeight, setEditorHeight] = useState(height);
  const { fontSize, tabSize, wordWrap } = useEditorStore();
  const containerRef = useRef<HTMLDivElement>(null);

  // 🚀 FIXED: Map language ID to Monaco language
  const monacoLanguage = languageMap[language] || languageMap[language.toString()] || 'plaintext';
  
  console.log('🎨 Monaco Editor Language:', { input: language, mapped: monacoLanguage });

  // 🔧 FIX: Dynamic height calculation for resizable panels
  useEffect(() => {
    const updateHeight = () => {
      if (containerRef.current) {
        const container = containerRef.current;
        const rect = container.getBoundingClientRect();
        const newHeight = Math.max(200, rect.height); // Minimum 200px
        setEditorHeight(`${newHeight}px`);
        
        // Force editor to resize if it exists
        if (editorRef.current) {
          setTimeout(() => {
            editorRef.current?.layout();
          }, 100);
        }
      }
    };

    // Update height on mount and resize
    updateHeight();
    
    // Listen for window resize
    window.addEventListener('resize', updateHeight);
    
    // Use ResizeObserver for container size changes
    let resizeObserver: ResizeObserver | null = null;
    if (containerRef.current) {
      resizeObserver = new ResizeObserver(updateHeight);
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', updateHeight);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, []);

  const handleEditorDidMount = (editor: editor.IStandaloneCodeEditor, monaco: any) => {
    editorRef.current = editor;
    setIsEditorReady(true);

    // 🔧 FIX: Force initial layout and focus
    setTimeout(() => {
      editor.layout();
      editor.focus();
    }, 100);

    // 🚀 ENHANCED: Custom editor configuration for better syntax highlighting
    editor.updateOptions({
      fontSize: fontSize || 14,
      tabSize: tabSize || 2,
      wordWrap: wordWrap ? 'on' : 'off',
      minimap: { enabled: true },
      scrollBeyondLastLine: false,
      automaticLayout: true, // 🔧 CRITICAL: Auto-layout for resizable containers
      bracketPairColorization: { enabled: true },
      guides: {
        bracketPairs: true,
        bracketPairsHorizontal: true,
        highlightActiveBracketPair: true,
        indentation: true
      },
      suggest: {
        snippetsPreventQuickSuggestions: false,
        showKeywords: true,
        showSnippets: true,
        showClasses: true,
        showFunctions: true,
        showVariables: true
      },
      quickSuggestions: {
        other: true,
        comments: false,
        strings: false
      },
      parameterHints: { enabled: true },
      hover: { enabled: true },
      lightbulb: { enabled: true },
      // 🚀 ENHANCED: Better syntax highlighting options
      semanticHighlighting: { enabled: true },
      colorDecorators: true,
      codeLens: true,
      folding: true,
      foldingStrategy: 'auto',
      showFoldingControls: 'always',
      matchBrackets: 'always',
      renderWhitespace: 'selection',
      renderControlCharacters: false,
      renderIndentGuides: true,
      highlightActiveIndentGuide: true
    });

    // Add custom keyboard shortcuts using Monaco's KeyMod
    try {
      // Save functionality
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
        console.log('Save shortcut pressed');
        window.dispatchEvent(new CustomEvent('editor-save'));
      });

      // Run code shortcut
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
        console.log('Run code shortcut pressed');
        window.dispatchEvent(new CustomEvent('editor-run'));
      });

      // Submit solution shortcut
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, () => {
        console.log('Submit solution shortcut pressed');
        window.dispatchEvent(new CustomEvent('editor-submit'));
      });

      // Format code shortcut
      editor.addCommand(monaco.KeyMod.Alt | monaco.KeyMod.Shift | monaco.KeyCode.KeyF, () => {
        editor.getAction('editor.action.formatDocument')?.run();
      });
    } catch (error) {
      console.warn('Could not add keyboard shortcuts:', error);
    }

    // 🚀 ENHANCED: Force syntax highlighting refresh
    setTimeout(() => {
      editor.getModel()?.updateOptions({ tabSize: tabSize || 2 });
      monaco.editor.setModelLanguage(editor.getModel(), monacoLanguage);
    }, 100);

    if (onMount) {
      onMount(editor);
    }
  };

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      onChange(value);
    }
  };

  // Update editor options when settings change
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.updateOptions({
        fontSize: fontSize || 14,
        tabSize: tabSize || 2,
        wordWrap: wordWrap ? 'on' : 'off'
      });
    }
  }, [fontSize, tabSize, wordWrap]);

  // 🚀 ENHANCED: Ensure proper language is set when it changes
  useEffect(() => {
    if (editorRef.current && isEditorReady) {
      const model = editorRef.current.getModel();
      if (model) {
        // Get Monaco instance and set language
        import('@monaco-editor/react').then(({ loader }) => {
          loader.init().then((monaco) => {
            monaco.editor.setModelLanguage(model, monacoLanguage);
            console.log('🎨 Language updated to:', monacoLanguage);
          });
        });
      }
    }
  }, [language, monacoLanguage, isEditorReady]);

  // 🔧 FIX: Force layout when height changes
  useEffect(() => {
    if (editorRef.current) {
      setTimeout(() => {
        editorRef.current?.layout();
      }, 100);
    }
  }, [editorHeight]);

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full min-h-[200px]" // 🔧 FIX: Ensure minimum height
      style={{ height: height === '100%' ? '100%' : editorHeight }}
    >
      {/* Loading indicator */}
      {!isEditorReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded z-10">
          <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
            <div className="animate-spin w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
            <span>Loading editor...</span>
          </div>
        </div>
      )}
      
      <Editor
        height={height === '100%' ? '100%' : editorHeight} // 🔧 FIX: Use calculated height
        width="100%" // 🔧 FIX: Ensure full width
        language={monacoLanguage}
        value={value}
        theme={theme}
        onChange={handleEditorChange}
        onMount={handleEditorDidMount}
        options={{
          readOnly,
          selectOnLineNumbers: true,
          roundedSelection: false,
          cursorStyle: 'line',
          automaticLayout: true, // 🔧 CRITICAL: Auto-layout for resizable containers
          glyphMargin: true,
          lineNumbersMinChars: 3,
          scrollbar: {
            useShadows: false,
            verticalHasArrows: true,
            horizontalHasArrows: true,
            vertical: 'auto',
            horizontal: 'auto',
            verticalScrollbarSize: 12,
            horizontalScrollbarSize: 12
          }
        }}
        loading={
          <div className="flex items-center justify-center h-full bg-gray-100 dark:bg-gray-800 rounded">
            <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
              <div className="animate-spin w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
              <span>Loading editor...</span>
            </div>
          </div>
        }
      />
    </div>
  );
}
