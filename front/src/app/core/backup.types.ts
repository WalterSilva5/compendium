export interface BackupSettings {
  enabled: boolean;
  dir: string;
  frequency: 'daily' | 'weekly';
  retention: number;
  lastAt: string | null;
  lastFile: string | null;
  lastError: string | null;
  dbFile: string;
  due: boolean;
  nextDueAt: string | null;
}

export interface BackupFile {
  name: string;
  path: string;
  size: number;
  modifiedAt: string;
}

export interface BackupResult {
  ok: boolean;
  skipped?: boolean;
  reason?: string;
  file?: string;
  size?: number;
  at?: string;
  pruned?: string[];
}
