import { useQRScanner } from '../qr-code/useQRScanner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Camera, AlertCircle, RotateCw } from 'lucide-react';
import { useEffect } from 'react';

export function CameraView() {
  const {
    qrResults,
    isScanning,
    isActive,
    isSupported,
    error,
    isLoading,
    canStartScanning,
    startScanning,
    stopScanning,
    switchCamera,
    clearResults,
    videoRef,
    canvasRef,
    retry,
  } = useQRScanner({
    facingMode: 'environment',
    scanInterval: 100,
  });

  useEffect(() => {
    startScanning();
    return () => {
      stopScanning();
    };
  }, []);

  const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

  if (isSupported === false) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl bg-white">
        <Card className="bg-white border-2 border-icp-blue">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-icp-blue">
              <Camera className="h-6 w-6" />
              QR Code Scanner
            </CardTitle>
            <CardDescription className="text-foreground">
              Camera Not Supported
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive" className="border-destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Your browser or device does not support camera access. Please try using a different browser or device.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl bg-white">
      <Card className="bg-white border-2 border-icp-blue">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-icp-blue">
            <Camera className="h-6 w-6" />
            QR Code Scanner
          </CardTitle>
          <CardDescription className="text-foreground">
            Point your camera at a QR code to scan it. The results will appear below.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Camera Preview */}
          <div className="relative aspect-video bg-black rounded-lg overflow-hidden border-2 border-icp-blue">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              playsInline
              muted
              autoPlay
            />
            <canvas ref={canvasRef} className="hidden" />
            
            {isScanning && (
              <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                Scanning...
              </div>
            )}
            
            {!isActive && !error && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <div className="text-white text-center">
                  <Camera className="h-12 w-12 mx-auto mb-2" />
                  <p>Camera is not active</p>
                </div>
              </div>
            )}
          </div>

          {/* Error Display */}
          {error && (
            <Alert variant="destructive" className="border-destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {error.type === 'permission' && 'Camera permission denied. Please allow camera access in your browser settings.'}
                {error.type === 'not-found' && 'No camera found on this device.'}
                {error.type === 'not-supported' && 'Camera is not supported on this browser.'}
                {error.type === 'unknown' && `An error occurred: ${error.message}`}
              </AlertDescription>
              <Button
                onClick={retry}
                variant="outline"
                size="sm"
                className="mt-2 border-icp-blue hover:bg-icp-blue hover:text-white"
              >
                <RotateCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </Alert>
          )}

          {/* Camera Controls */}
          <div className="flex gap-2 flex-wrap">
            <Button
              onClick={startScanning}
              disabled={!canStartScanning || isActive}
              className="flex-1 bg-icp-blue hover:bg-icp-blue/90 border-2 border-icp-blue text-white"
            >
              {isLoading ? 'Starting...' : 'Start Scanning'}
            </Button>
            <Button
              onClick={stopScanning}
              disabled={isLoading || !isActive}
              variant="outline"
              className="flex-1 border-2 border-icp-blue hover:bg-icp-blue hover:text-white"
            >
              Stop
            </Button>
            {isMobile && (
              <Button
                onClick={switchCamera}
                disabled={isLoading || !isActive}
                variant="outline"
                className="border-2 border-icp-blue hover:bg-icp-blue hover:text-white"
              >
                <RotateCw className="h-4 w-4 mr-2" />
                Switch
              </Button>
            )}
          </div>

          {/* Scanned Results */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-icp-blue">Scanned QR Codes</h3>
              {qrResults.length > 0 && (
                <Button
                  onClick={clearResults}
                  variant="outline"
                  size="sm"
                  className="border-icp-blue hover:bg-icp-blue hover:text-white"
                >
                  Clear All
                </Button>
              )}
            </div>

            {qrResults.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground border-2 border-icp-blue rounded-lg">
                No QR codes scanned yet
              </div>
            ) : (
              <div className="space-y-3">
                {qrResults.map((result) => (
                  <div
                    key={result.timestamp}
                    className="p-4 bg-muted rounded-lg border-2 border-icp-blue"
                  >
                    <div className="text-xs text-muted-foreground mb-2">
                      {new Date(result.timestamp).toLocaleString()}
                    </div>
                    <div className="font-mono text-sm break-all text-foreground">
                      {result.data}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
