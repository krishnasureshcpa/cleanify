export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function formatDate(timestamp: number | null): string {
  if (!timestamp) return '—';
  return new Date(timestamp * 1000).toLocaleDateString('en-CA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function fileIcon(fileType: string, isDir: boolean): string {
  if (isDir) return '📁';
  switch (fileType.toLowerCase()) {
    case 'log': return '📋';
    case 'cache': return '⚡';
    case 'tmp':
    case 'temp': return '🗂';
    case 'zip':
    case 'gz':
    case 'tar': return '🗜';
    case 'mp4':
    case 'mov':
    case 'avi':
    case 'mkv': return '🎬';
    case 'mp3':
    case 'wav':
    case 'flac':
    case 'aac': return '🎵';
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
    case 'heic': return '🖼';
    case 'pdf': return '📄';
    case 'dmg': return '💿';
    default: return '📄';
  }
}
