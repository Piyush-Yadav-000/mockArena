import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
}

export function formatTime(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  const minutes = seconds / 60;
  return `${minutes.toFixed(1)}m`;
}

export function formatMemory(kb: number): string {
  if (kb < 1024) return `${kb}KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)}MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(1)}GB`;
}

export function truncateText(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
}

export function getStatusColor(status: string): string {
  const statusMap: Record<string, string> = {
    'ACCEPTED': 'text-success-600 bg-success-50',
    'WRONG_ANSWER': 'text-danger-600 bg-danger-50',
    'TIME_LIMIT_EXCEEDED': 'text-warning-600 bg-warning-50',
    'RUNTIME_ERROR': 'text-danger-600 bg-danger-50',
    'COMPILATION_ERROR': 'text-gray-600 bg-gray-50',
    'PENDING': 'text-warning-600 bg-warning-50',
  };
  return statusMap[status] || 'text-gray-600 bg-gray-50';
}
