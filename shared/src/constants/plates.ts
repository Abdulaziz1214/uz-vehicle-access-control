export const UZBEKISTAN_PLATE_PATTERNS = [
  /^\d{2}[A-Z]\d{3}[A-Z]{2}$/,
  /^\d{2}[A-Z]{2}\d{3}$/,
  /^\d{2}\d{3}[A-Z]{3}$/
] as const;

export const OCR_ALPHABET_FIXES: Record<string, string> = {
  '0': 'O',
  '1': 'I',
  '2': 'Z',
  '5': 'S',
  '6': 'G',
  '8': 'B'
};

export const OCR_DIGIT_FIXES: Record<string, string> = {
  O: '0',
  Q: '0',
  D: '0',
  I: '1',
  L: '1',
  Z: '2',
  S: '5',
  B: '8',
  G: '6'
};

export const MAX_HISTORY_ITEMS = 8;
