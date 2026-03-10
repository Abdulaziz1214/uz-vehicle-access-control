import type { BlockedPlate, OcrResponse, PlateCheckResult } from '@shared/index';

export type { BlockedPlate, OcrResponse, PlateCheckResult };

export type ScanState = 'idle' | 'requesting' | 'ready' | 'error';

export interface ScanHistoryItem {
  plate: string;
  status: 'allowed' | 'blocked' | 'invalid';
  timestamp: string;
}
