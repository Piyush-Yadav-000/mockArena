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
  return `${(seconds / 60).toFixed(1)}m`;
}

export function formatMemory(kb: number): string {
  if (kb < 1024) return `${kb}KB`;
  const mb = kb / 1024;
  return mb < 1024 ? `${mb.toFixed(1)}MB` : `${(mb / 1024).toFixed(1)}GB`;
}
