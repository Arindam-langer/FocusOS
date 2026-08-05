export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function parseTimeInput(raw: string): number {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return 25 * 60;

  if (trimmed.endsWith('s')) {
    const secs = parseInt(trimmed.replace('s', ''), 10);
    return isNaN(secs) ? 1 : Math.max(1, secs);
  }

  if (trimmed.endsWith('m')) {
    const mins = parseInt(trimmed.replace('m', ''), 10);
    return isNaN(mins) ? 60 : Math.max(1, mins * 60);
  }

  if (trimmed.includes(':')) {
    const parts = trimmed.split(':');
    const mins = parseInt(parts[0] || '0', 10);
    const secs = parseInt(parts[1] || '0', 10);
    if (!isNaN(mins) && !isNaN(secs)) {
      return Math.max(1, mins * 60 + secs);
    }
  }

  const num = parseInt(trimmed, 10);
  if (!isNaN(num)) {
    return Math.max(1, num * 60);
  }

  return 25 * 60;
}
