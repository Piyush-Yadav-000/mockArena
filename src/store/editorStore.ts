import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface EditorState {
  selectedLanguage: number;
  code: string;
  theme: 'vs-dark' | 'vs-light';
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  
  // Actions
  setSelectedLanguage: (language: number) => void;
  setCode: (code: string) => void;
  setTheme: (theme: 'vs-dark' | 'vs-light') => void;
  setFontSize: (size: number) => void;
  setTabSize: (size: number) => void;
  setWordWrap: (wrap: boolean) => void;
  resetEditor: () => void;
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get) => ({
      selectedLanguage: 62, // Default to Java
      code: '',
      theme: 'vs-dark',
      fontSize: 14,
      tabSize: 4,
      wordWrap: false,

      setSelectedLanguage: (language) => set({ selectedLanguage: language }),
      setCode: (code) => set({ code }),
      setTheme: (theme) => set({ theme }),
      setFontSize: (fontSize) => set({ fontSize }),
      setTabSize: (tabSize) => set({ tabSize }),
      setWordWrap: (wordWrap) => set({ wordWrap }),
      
      resetEditor: () => set({ 
        code: '', 
        selectedLanguage: 62,
        theme: 'vs-dark',
        fontSize: 14,
        tabSize: 4,
        wordWrap: false
      })
    }),
    {
      name: 'mockarena-editor-settings',
      partialize: (state) => ({
        selectedLanguage: state.selectedLanguage,
        theme: state.theme,
        fontSize: state.fontSize,
        tabSize: state.tabSize,
        wordWrap: state.wordWrap
      })
    }
  )
);
