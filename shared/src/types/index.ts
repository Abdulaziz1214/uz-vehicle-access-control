export type PlateSource = 'manual' | 'image' | 'camera';

export interface BlockedPlate {
  id: number;
  plate: string;
  originalInput: string;
  source: Exclude<PlateSource, 'camera'>;
  createdAt: string;
}

export interface PlateCheckResult {
  plate: string;
  normalizedPlate: string | null;
  found: boolean;
  status: 'allowed' | 'blocked' | 'invalid';
}

export interface OcrCandidate {
  raw: string;
  normalized: string;
  confidence: number;
}

export interface OcrResponse {
  candidates: OcrCandidate[];
  bestCandidate: OcrCandidate | null;
}

export interface ApiErrorPayload {
  message: string;
  issues?: string[];
}
