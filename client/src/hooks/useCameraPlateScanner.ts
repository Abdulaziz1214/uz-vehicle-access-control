import { useEffect, useRef, useState } from 'react';
import { MAX_HISTORY_ITEMS, isValidUzbekistanPlate, normalizePlate } from '@shared/index';
import { apiClient } from '@/api/client';
import { preprocessCanvasFrame, recognizePlateFromCanvas } from '@/lib/ocr';
import type { PlateCheckResult, ScanHistoryItem, ScanState } from '@/types';

const SCAN_INTERVAL_MS = 1600;
const RECHECK_COOLDOWN_MS = 5000;
const MIN_CONFIDENCE = 55;

export const useCameraPlateScanner = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastSubmittedPlateRef = useRef<{ plate: string; at: number } | null>(null);
  const inFlightRef = useRef(false);
  const scanTimerRef = useRef<number | null>(null);
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [permissionMessage, setPermissionMessage] = useState('Camera permission is required.');
  const [recognizedPlate, setRecognizedPlate] = useState<string>('');
  const [ocrConfidence, setOcrConfidence] = useState<number>(0);
  const [result, setResult] = useState<PlateCheckResult | null>(null);
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      setScanState('requesting');

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });

        if (!videoRef.current) {
          return;
        }

        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setScanState('ready');
      } catch (error) {
        console.error(error);
        setPermissionMessage('Unable to access camera. Check browser permission and HTTPS/local access.');
        setScanState('error');
      }
    };

    void startCamera();

    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    if (scanState !== 'ready') {
      return;
    }

    const tick = async () => {
      if (inFlightRef.current) {
        return;
      }

      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (!video || !canvas || video.readyState < HTMLMediaElement.HAVE_ENOUGH_DATA) {
        return;
      }

      inFlightRef.current = true;

      const processedCanvas = preprocessCanvasFrame(video, canvas);
      const candidate = await recognizePlateFromCanvas(processedCanvas).catch(() => null);

      try {
        if (!candidate || candidate.confidence < MIN_CONFIDENCE) {
          return;
        }

        const normalized = normalizePlate(candidate.normalized);
        if (!isValidUzbekistanPlate(normalized)) {
          return;
        }

        setRecognizedPlate(normalized);
        setOcrConfidence(candidate.confidence);

        const last = lastSubmittedPlateRef.current;
        if (last && last.plate === normalized && Date.now() - last.at < RECHECK_COOLDOWN_MS) {
          return;
        }

        lastSubmittedPlateRef.current = {
          plate: normalized,
          at: Date.now()
        };

        const response = await apiClient.checkPlate(normalized).catch(() => null);
        if (!response) {
          return;
        }

        setResult(response);
        setHistory((current) =>
          [
            {
              plate: response.normalizedPlate ?? normalized,
              status: response.status,
              timestamp: new Date().toISOString()
            },
            ...current
          ].slice(0, MAX_HISTORY_ITEMS)
        );
      } finally {
        inFlightRef.current = false;
      }
    };

    scanTimerRef.current = window.setInterval(() => {
      void tick();
    }, SCAN_INTERVAL_MS);

    return () => {
      if (scanTimerRef.current) {
        window.clearInterval(scanTimerRef.current);
      }
    };
  }, [scanState]);

  return {
    videoRef,
    canvasRef,
    scanState,
    permissionMessage,
    recognizedPlate,
    ocrConfidence,
    result,
    history
  };
};
