export type Status = 'idle' | 'loading' | 'success' | 'error';
export type ThemeMode = 'light' | 'dark' | 'system';

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

export interface BaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}
