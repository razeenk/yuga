import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, ImageUp, AlertTriangle, Loader2 } from 'lucide-react';

interface QrPassScannerProps {
  onDetected: (decodedText: string) => void;
}

type CameraPermissionState = 'unknown' | 'prompt' | 'granted' | 'denied';

const getRawErrorMessage = (err: unknown): string => {
  if (err instanceof Error) {
    return `${err.name}: ${err.message}`;
  }
  if (typeof err === 'string') {
    return err;
  }
  try {
    return JSON.stringify(err);
  } catch {
    return String(err ?? '');
  }
};

const classifyCameraError = (
  err: unknown
): { message: string; canFallbackToDeviceList: boolean; isPermissionDenied: boolean } => {
  const raw = getRawErrorMessage(err);

  if (
    !window.isSecureContext ||
    /secure context|https or localhost|navigator\.mediaDevices not supported|streaming not supported/i.test(
      raw
    )
  ) {
    return {
      message:
        'Live camera access requires a secure connection (HTTPS or localhost). Open the admin panel over HTTPS, or use Scan Pass Image / Pass ID lookup.',
      canFallbackToDeviceList: false,
      isPermissionDenied: false,
    };
  }

  if (
    /NotAllowedError|PermissionDeniedError|Permission denied|Permission dismissed|denied by system|SecurityError/i.test(
      raw
    )
  ) {
    return {
      message:
        'Camera permission was denied or blocked. Allow camera access from the browser address bar (site settings) and device privacy settings, then tap Start Camera again.',
      canFallbackToDeviceList: false,
      isPermissionDenied: true,
    };
  }

  if (/NotReadableError|TrackStartError|AbortError|Could not start video source/i.test(raw)) {
    return {
      message:
        'Camera is currently busy or unavailable (it may be open in another app or browser tab). Close other camera apps and try again.',
      canFallbackToDeviceList: false,
      isPermissionDenied: false,
    };
  }

  if (/OverconstrainedError|ConstraintNotSatisfiedError|NotFoundError|DevicesNotFoundError/i.test(raw)) {
    return {
      message: 'No compatible camera device was found on this browser. Use Scan Pass Image or Pass ID lookup.',
      canFallbackToDeviceList: true,
      isPermissionDenied: false,
    };
  }

  return {
    message:
      raw && raw !== '{}'
        ? raw
        : 'Unable to access camera. Allow camera permission or use Scan Pass Image / Pass ID lookup.',
    canFallbackToDeviceList: true,
    isPermissionDenied: false,
  };
};

export const QrPassScanner: React.FC<QrPassScannerProps> = ({ onDetected }) => {
  const rawId = useId();
  const containerId = `qr-reader-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const mountedRef = useRef(true);
  const startingRef = useRef(false);
  const lastScanRef = useRef<{ text: string; time: number }>({ text: '', time: 0 });
  const onDetectedRef = useRef(onDetected);
  onDetectedRef.current = onDetected;

  const [isScanning, setIsScanning] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [permissionState, setPermissionState] = useState<CameraPermissionState>('unknown');

  const cleanupScannerInstance = useCallback(async (instance: Html5Qrcode | null) => {
    if (!instance) return;
    try {
      if (instance.isScanning) {
        await instance.stop();
      }
    } catch {
      // Ignore if already stopped
    }
    try {
      instance.clear();
    } catch {
      // Ignore cleanup errors
    }
  }, []);

  const stopCamera = useCallback(async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    await cleanupScannerInstance(instance);
    if (mountedRef.current) {
      setIsScanning(false);
    }
  }, [cleanupScannerInstance]);

  useEffect(() => {
    mountedRef.current = true;
    let permStatus: PermissionStatus | null = null;

    const watchCameraPermission = async () => {
      if (!navigator.permissions?.query) return;
      try {
        permStatus = await navigator.permissions.query({
          name: 'camera' as PermissionName,
        });
        if (!mountedRef.current) return;
        setPermissionState(permStatus.state);
        permStatus.onchange = () => {
          if (!mountedRef.current || !permStatus) return;
          setPermissionState(permStatus.state);
          if (permStatus.state === 'granted') {
            setCameraError(null);
          }
        };
      } catch {
        // Browsers like Firefox/Safari may reject 'camera' in Permissions API
      }
    };

    void watchCameraPermission();

    return () => {
      mountedRef.current = false;
      if (permStatus) {
        permStatus.onchange = null;
      }
      const instance = scannerRef.current;
      scannerRef.current = null;
      void cleanupScannerInstance(instance);
    };
  }, [cleanupScannerInstance]);

  const handleDecoded = (decodedText: string) => {
    const now = Date.now();
    if (
      lastScanRef.current.text === decodedText &&
      now - lastScanRef.current.time < 2200
    ) {
      return;
    }
    lastScanRef.current = { text: decodedText, time: now };
    onDetectedRef.current(decodedText);
  };

  const startCamera = async () => {
    if (startingRef.current) return;

    setCameraError(null);

    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Live camera access requires a secure connection (HTTPS or localhost). Open the admin panel over HTTPS, or use Scan Pass Image / Pass ID lookup.'
      );
      return;
    }

    startingRef.current = true;
    setIsStarting(true);

    try {
      await stopCamera();
      if (!mountedRef.current) return;

      const scanner = new Html5Qrcode(containerId, false);
      scannerRef.current = scanner;

      const config = {
        fps: 10,
        qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
          const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
          const size = Math.max(50, Math.min(230, Math.floor(minEdge * 0.72)));
          return { width: size, height: size };
        },
      };

      try {
        await scanner.start(
          { facingMode: 'environment' },
          config,
          (text) => handleDecoded(text),
          () => {}
        );
      } catch (primaryErr) {
        const classified = classifyCameraError(primaryErr);
        if (!classified.canFallbackToDeviceList) {
          throw primaryErr;
        }

        // Check video inputs without re-prompting if no camera exists
        const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
        const videoInputs = devices.filter((d) => d.kind === 'videoinput');
        if (videoInputs.length === 0) {
          throw new Error(
            'No camera device was found on this browser. Use Scan Pass Image or Pass ID lookup.'
          );
        }

        // Fallback for desktops/laptops that reject facingMode constraints
        const cameras = await Html5Qrcode.getCameras();
        if (!cameras || cameras.length === 0) {
          throw new Error('No camera device found on this browser.');
        }
        await scanner.start(
          cameras[0].id,
          config,
          (text) => handleDecoded(text),
          () => {}
        );
      }

      if (!mountedRef.current) {
        scannerRef.current = null;
        await cleanupScannerInstance(scanner);
        return;
      }

      setPermissionState('granted');
      setIsScanning(true);
    } catch (err) {
      await stopCamera();
      if (!mountedRef.current) return;

      const classified = classifyCameraError(err);
      if (classified.isPermissionDenied) {
        setPermissionState('denied');
      }
      setCameraError(classified.message);
      setIsScanning(false);
    } finally {
      startingRef.current = false;
      if (mountedRef.current) {
        setIsStarting(false);
      }
    }
  };

  const handleScanImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || startingRef.current) return;

    setCameraError(null);
    try {
      await stopCamera();
      const scanner = new Html5Qrcode(containerId, false);
      scannerRef.current = scanner;
      const decodedText = await scanner.scanFile(file, false);
      try {
        scanner.clear();
      } catch {
        // Ignore
      }
      if (scannerRef.current === scanner) {
        scannerRef.current = null;
      }
      handleDecoded(decodedText);
    } catch {
      setCameraError('No readable QR code found in the selected image.');
    }
  };

  return (
    <div className="space-y-3">
      <div className="bg-[#0a0a0a] border border-[#27272a] p-3">
        <div className="relative w-full">
          {/* Keep the Html5Qrcode mount node free of React children to avoid DOM reconciliation conflicts */}
          <div
            id={containerId}
            className={`w-full overflow-hidden ${isScanning ? 'min-h-[260px]' : 'min-h-[160px]'}`}
          />
          {!isScanning && (
            <div className="absolute inset-0 flex items-center justify-center p-4 text-center font-mono text-xs text-[#a1a1aa] pointer-events-none">
              {isStarting ? (
                <span>Requesting camera permission...</span>
              ) : (
                <span>
                  Camera is idle. Tap <strong className="text-[#80ff2c]">Start Camera</strong> to scan a delegate&apos;s ID pass QR code.
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {!cameraError && permissionState === 'denied' && !isScanning && (
        <div className="p-3 bg-[#17171a] border border-[#facc15]/50 font-mono text-xs text-[#facc15] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>
            Camera permission is currently blocked in your browser. Click the site settings icon in the address bar to allow Camera access, then tap Start Camera.
          </span>
        </div>
      )}

      {cameraError && (
        <div className="p-3 bg-[#17171a] border border-[#facc15]/50 font-mono text-xs text-[#facc15] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{cameraError}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2.5">
        {isScanning ? (
          <button
            type="button"
            onClick={() => void stopCamera()}
            className="btn-outline-brutal flex-1 py-2.5 px-4 text-xs border-[#f87171] text-[#f87171] hover:border-[#f87171] hover:text-[#f87171]"
          >
            <CameraOff className="w-4 h-4" />
            <span>Stop Camera</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={isStarting}
            onClick={() => void startCamera()}
            className="btn-brutal flex-1 py-2.5 px-4 text-xs disabled:opacity-60"
          >
            {isStarting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Starting...</span>
              </>
            ) : (
              <>
                <Camera className="w-4 h-4" />
                <span>Start Camera</span>
              </>
            )}
          </button>
        )}

        <label
          className={`btn-outline-brutal py-2.5 px-4 text-xs ${
            isStarting ? 'opacity-60 pointer-events-none' : 'cursor-pointer'
          }`}
        >
          <ImageUp className="w-4 h-4" />
          <span>Scan Pass Image</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={isStarting}
            onChange={(e) => void handleScanImageFile(e)}
            className="sr-only"
          />
        </label>
      </div>
    </div>
  );
};
