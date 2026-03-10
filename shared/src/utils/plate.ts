import { OCR_ALPHABET_FIXES, OCR_DIGIT_FIXES, UZBEKISTAN_PLATE_PATTERNS } from '../constants/plates.js';

const sanitizePlateInput = (value: string): string =>
  value.toUpperCase().replace(/[\s-]/g, '').replace(/[^A-Z0-9]/g, '');

const applyPositionAwareFixes = (input: string): string => {
  const chars = input.split('');

  return chars
    .map((char, index) => {
      if (index <= 1 || index === 3 || index === 4 || index === 5) {
        return OCR_DIGIT_FIXES[char] ?? char;
      }

      return OCR_ALPHABET_FIXES[char] ?? char;
    })
    .join('');
};

export const normalizePlate = (value: string): string => {
  const sanitized = sanitizePlateInput(value);

  if (!sanitized) {
    return '';
  }

  const fixed = applyPositionAwareFixes(sanitized);
  const firstPattern = /^(\d{2})([A-Z])(\d{3})([A-Z]{2})$/;

  if (firstPattern.test(fixed)) {
    return fixed;
  }

  return fixed;
};

export const isValidUzbekistanPlate = (value: string): boolean => {
  const normalized = normalizePlate(value);

  return UZBEKISTAN_PLATE_PATTERNS.some((pattern) => pattern.test(normalized));
};

export const extractPlateCandidates = (text: string): string[] => {
  const compact = sanitizePlateInput(text);
  const windowSize = 8;
  const candidates = new Set<string>();

  for (let index = 0; index <= compact.length - windowSize; index += 1) {
    const slice = compact.slice(index, index + windowSize);
    const normalized = normalizePlate(slice);

    if (isValidUzbekistanPlate(normalized)) {
      candidates.add(normalized);
    }
  }

  const directNormalized = normalizePlate(compact);
  if (isValidUzbekistanPlate(directNormalized)) {
    candidates.add(directNormalized);
  }

  return [...candidates];
};

export const chooseBestPlateCandidate = (
  values: Array<{ text: string; confidence: number }>
): { normalized: string; confidence: number; raw: string } | null => {
  const matched = values
    .flatMap((value) =>
      extractPlateCandidates(value.text).map((candidate) => ({
        normalized: candidate,
        confidence: value.confidence,
        raw: value.text
      }))
    )
    .sort((left, right) => right.confidence - left.confidence);

  return matched[0] ?? null;
};
