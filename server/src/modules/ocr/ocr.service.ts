import { createWorker } from 'tesseract.js';
import type { OcrResponse } from '../../../../shared/src/index.js';
import { chooseBestPlateCandidate } from '../../../../shared/src/index.js';

export const processImageOcr = async (image: Buffer): Promise<OcrResponse> => {
  const worker = await createWorker('eng');

  try {
    const result = await worker.recognize(image);
    const textBlocks = result.data.text
      .split(/\n+/)
      .map((text) => text.trim())
      .filter(Boolean)
      .map((text) => ({
        text,
        confidence: result.data.confidence
      }));
    const bestCandidate = chooseBestPlateCandidate([
      {
        text: result.data.text,
        confidence: result.data.confidence
      },
      ...textBlocks
    ]);

    return {
      candidates: bestCandidate
        ? [
            {
              raw: bestCandidate.raw,
              normalized: bestCandidate.normalized,
              confidence: bestCandidate.confidence
            }
          ]
        : [],
      bestCandidate: bestCandidate
        ? {
            raw: bestCandidate.raw,
            normalized: bestCandidate.normalized,
            confidence: bestCandidate.confidence
          }
        : null
    };
  } finally {
    await worker.terminate();
  }
};
