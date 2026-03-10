import { createWorker, type Worker } from 'tesseract.js';
import { chooseBestPlateCandidate } from '@shared/index';

let workerPromise: Promise<Worker> | null = null;

const getWorker = async () => {
  if (!workerPromise) {
    workerPromise = createWorker('eng');
  }

  return workerPromise;
};

export const preprocessCanvasFrame = (
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement
): HTMLCanvasElement => {
  const width = video.videoWidth;
  const height = video.videoHeight;
  const cropWidth = Math.floor(width * 0.8);
  const cropHeight = Math.floor(height * 0.28);
  const offsetX = Math.floor((width - cropWidth) / 2);
  const offsetY = Math.floor(height * 0.42 - cropHeight / 2);

  canvas.width = cropWidth;
  canvas.height = cropHeight;

  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) {
    return canvas;
  }

  context.drawImage(video, offsetX, offsetY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
  const image = context.getImageData(0, 0, cropWidth, cropHeight);

  for (let index = 0; index < image.data.length; index += 4) {
    const grayscale =
      image.data[index] * 0.3 + image.data[index + 1] * 0.59 + image.data[index + 2] * 0.11;
    const boosted = grayscale > 135 ? 255 : Math.max(0, grayscale - 40);

    image.data[index] = boosted;
    image.data[index + 1] = boosted;
    image.data[index + 2] = boosted;
  }

  context.putImageData(image, 0, 0);
  return canvas;
};

export const recognizePlateFromCanvas = async (canvas: HTMLCanvasElement) => {
  const worker = await getWorker();
  const result = await worker.recognize(canvas);

  const textBlocks = result.data.text
    .split(/\n+/)
    .map((text) => text.trim())
    .filter(Boolean)
    .map((text) => ({
      text,
      confidence: result.data.confidence
    }));

  return chooseBestPlateCandidate([
    {
      text: result.data.text,
      confidence: result.data.confidence
    },
    ...textBlocks
  ]);
};
