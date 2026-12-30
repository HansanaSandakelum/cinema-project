import { useEffect, useRef, useState } from 'react';

/** Built into some browsers, such as Chrome on Android. TypeScript does not know it yet. */
interface BarcodeDetector {
  detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]>;
}
type DetectorClass = new (options: { formats: string[] }) => BarcodeDetector;
const detectorClass = () =>
  (window as unknown as { BarcodeDetector?: DetectorClass }).BarcodeDetector;

export const canScan = (): boolean => detectorClass() !== undefined && 'mediaDevices' in navigator;

const LOOK_EVERY = 250;

/** Shows the back camera in a video and reports every QR code that it sees. */
export function useScanner(onCode: (text: string) => void) {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const report = useRef(onCode);
  useEffect(() => {
    report.current = onCode;
  });

  useEffect(() => {
    const Detector = detectorClass();
    const element = video.current;
    if (!Detector || !element) return;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;

    const start = async () => {
      try {
        const detector = new Detector({ formats: ['qr_code'] });
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (stopped) return stop();
        element.srcObject = stream;
        await element.play();
        const look = async () => {
          const codes = await detector.detect(element).catch(() => []);
          if (stopped) return;
          if (codes[0]) report.current(codes[0].rawValue);
          timer = setTimeout(() => void look(), LOOK_EVERY);
        };
        await look();
      } catch {
        // No camera, or the person said no. Typing the reference still works.
        if (!stopped) setFailed(true);
      }
    };
    const stop = () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
    void start();
    return stop;
  }, []);

  return { video, failed };
}
