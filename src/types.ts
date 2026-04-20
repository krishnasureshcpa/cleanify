export interface FileEntry {
  path: string;
  name: string;
  size: number;
  is_dir: boolean;
  modified: number | null;
  created: number | null;
  file_type: string;
}

export interface ScanResult {
  scan_type: string;
  total_files: number;
  total_size: number;
  files: FileEntry[];
  scan_path: string;
  scanned_at: number;
}

export interface DiskInfo {
  total_space: number;
  available_space: number;
  used_space: number;
  percent_used: number;
}

export interface MemoryInfo {
  total: number;
  used: number;
  free: number;
  wired: number;
  compressed: number;
}

export interface DeleteResult {
  deleted_files: number;
  deleted_size: number;
  errors: string[];
}

export type NavSection =
  | 'dashboard'
  | 'duplicates'
  | 'projects'
  | 'organize'
  | 'cleanup'
  | 'analytics'
  | 'settings';
