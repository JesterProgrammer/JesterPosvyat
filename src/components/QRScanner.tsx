import React, { useEffect, useRef, useState } from 'react';
import QrScanner from 'qr-scanner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, CameraOff, Scan } from 'lucide-react';

interface QRScannerProps {
  onScan: (data: string) => void;
  isScanning: boolean;
  setIsScanning: (scanning: boolean) => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({ onScan, isScanning, setIsScanning }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);
  const [hasCamera, setHasCamera] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if camera is available
    QrScanner.hasCamera().then(setHasCamera);
  }, []);

  useEffect(() => {
    if (!videoRef.current) return;

    if (isScanning) {
      startScanning();
    } else {
      stopScanning();
    }

    return () => {
      stopScanning();
    };
  }, [isScanning]);

  const startScanning = async () => {
    if (!videoRef.current || !hasCamera) return;

    try {
      setError(null);
      
      scannerRef.current = new QrScanner(
        videoRef.current,
        (result) => {
          onScan(result.data);
          setIsScanning(false);
        },
        {
          highlightScanRegion: true,
          highlightCodeOutline: true,
          preferredCamera: 'environment', // Use back camera on mobile
        }
      );

      await scannerRef.current.start();
    } catch (err) {
      console.error('QR Scanner error:', err);
      setError('Не удалось запустить камеру. Проверьте разрешения.');
      setIsScanning(false);
    }
  };

  const stopScanning = () => {
    if (scannerRef.current) {
      scannerRef.current.stop();
      scannerRef.current.destroy();
      scannerRef.current = null;
    }
  };

  const toggleScanning = () => {
    setIsScanning(!isScanning);
  };

  if (!hasCamera) {
    return (
      <Card className="bg-slate-900/50 border-cyan-800/30">
        <CardHeader>
          <CardTitle className="text-cyan-300 flex items-center">
            <CameraOff className="h-5 w-5 mr-2" />
            Камера недоступна
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-400">
            Для сканирования QR кодов необходима камера. 
            Убедитесь, что устройство имеет камеру и разрешения предоставлены.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-slate-900/50 border-cyan-800/30">
      <CardHeader>
        <CardTitle className="text-cyan-300 flex items-center">
          <Scan className="h-5 w-5 mr-2" />
          QR Сканер
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <video
            ref={videoRef}
            className="w-full h-64 bg-black rounded border border-cyan-800/30 object-cover"
            style={{ display: isScanning ? 'block' : 'none' }}
          />
          
          {!isScanning && (
            <div className="w-full h-64 bg-slate-800/50 rounded border border-cyan-800/30 flex items-center justify-center">
              <div className="text-center text-slate-400">
                <Camera className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Нажмите "Начать сканирование" для запуска камеры</p>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 bg-red-900/20 border border-red-800/30 rounded text-red-300 text-sm">
            {error}
          </div>
        )}

        <Button
          onClick={toggleScanning}
          className={isScanning 
            ? "w-full bg-red-600 hover:bg-red-700 text-white" 
            : "w-full bg-cyan-600 hover:bg-cyan-700 text-white"
          }
        >
          {isScanning ? (
            <>
              <CameraOff className="h-4 w-4 mr-2" />
              Остановить сканирование
            </>
          ) : (
            <>
              <Camera className="h-4 w-4 mr-2" />
              Начать сканирование
            </>
          )}
        </Button>

        {isScanning && (
          <div className="text-center text-sm text-slate-400">
            <p>Наведите камеру на QR код для сканирования</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};