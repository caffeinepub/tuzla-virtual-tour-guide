import { useState, useEffect } from 'react';
import { useQRScanner } from '../qr-code/useQRScanner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Trophy, Camera, MapPin, Gift, AlertCircle, RotateCw, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../lib/translations';
import { Badge } from './ui/badge';
import { useOisyWallet } from '../contexts/OisyWalletContext';

export function QuestGameView() {
  const { language } = useLanguage();
  const { isConnected } = useOisyWallet();
  const [showScanner, setShowScanner] = useState(false);
  const [discoveredLocations, setDiscoveredLocations] = useState<string[]>([]);
  const [showRewardMessage, setShowRewardMessage] = useState(false);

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
    clearResults,
    videoRef,
    canvasRef,
    retry,
  } = useQRScanner({
    facingMode: 'environment',
    scanInterval: 100,
  });

  // Handle QR scan results
  useEffect(() => {
    if (qrResults.length > 0) {
      const latestResult = qrResults[0];
      if (!discoveredLocations.includes(latestResult.data)) {
        setDiscoveredLocations(prev => [...prev, latestResult.data]);
        setShowRewardMessage(true);
        setTimeout(() => setShowRewardMessage(false), 5000);
      }
    }
  }, [qrResults, discoveredLocations]);

  // Cleanup scanner when closing
  useEffect(() => {
    if (!showScanner && isActive) {
      stopScanning();
    }
  }, [showScanner, isActive, stopScanning]);

  const handleOpenScanner = async () => {
    setShowScanner(true);
    setTimeout(() => {
      startScanning();
    }, 100);
  };

  const handleCloseScanner = () => {
    stopScanning();
    setShowScanner(false);
    clearResults();
  };

  const translations = {
    title: {
      english: 'Quest Game',
      bosnian: 'Potraga',
      turkish: 'Görev Oyunu',
    },
    description: {
      english: 'Explore Tuzla and discover hidden locations to earn NFT rewards',
      bosnian: 'Istražite Tuzlu i otkrijte skrivene lokacije za NFT nagrade',
      turkish: 'Tuzla\'yı keşfedin ve NFT ödülleri kazanmak için gizli konumları bulun',
    },
    mapTitle: {
      english: 'Quest Map',
      bosnian: 'Mapa Potrage',
      turkish: 'Görev Haritası',
    },
    scanLocation: {
      english: 'Scan Location QR Code',
      bosnian: 'Skenirajte QR kod lokacije',
      turkish: 'Konum QR Kodunu Tarayın',
    },
    discoveredTitle: {
      english: 'Discovered Locations',
      bosnian: 'Otkrivene Lokacije',
      turkish: 'Keşfedilen Konumlar',
    },
    noDiscoveries: {
      english: 'No locations discovered yet. Start scanning QR codes at tourist attractions!',
      bosnian: 'Još nema otkrivenih lokacija. Počnite skenirati QR kodove na turističkim atrakcijama!',
      turkish: 'Henüz keşfedilen konum yok. Turistik yerlerdeki QR kodlarını taramaya başlayın!',
    },
    discoveryMessage: {
      english: "You've discovered a location!",
      bosnian: 'Otkrili ste lokaciju!',
      turkish: 'Bir konum keşfettiniz!',
    },
    rewardMessage: {
      english: 'NFT reward coming soon!',
      bosnian: 'NFT nagrada uskoro!',
      turkish: 'NFT ödülü yakında!',
    },
    walletRequired: {
      english: 'Connect your wallet to earn NFT rewards',
      bosnian: 'Povežite novčanik za NFT nagrade',
      turkish: 'NFT ödülleri kazanmak için cüzdanınızı bağlayın',
    },
    closeScanner: {
      english: 'Close Scanner',
      bosnian: 'Zatvori Skener',
      turkish: 'Tarayıcıyı Kapat',
    },
    startScanning: {
      english: 'Start Scanning',
      bosnian: 'Počni Skeniranje',
      turkish: 'Taramayı Başlat',
    },
    stopScanning: {
      english: 'Stop',
      bosnian: 'Zaustavi',
      turkish: 'Durdur',
    },
  };

  const t = (key: keyof typeof translations) => translations[key][language];

  const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl bg-white">
      <Card className="bg-white border-2 border-icp-blue">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-icp-blue">
            <Trophy className="h-6 w-6" />
            {t('title')}
          </CardTitle>
          <CardDescription className="text-foreground">
            {t('description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Reward Message */}
          {showRewardMessage && (
            <Alert className="border-green-500 bg-green-50">
              <Gift className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800 font-semibold">
                {t('discoveryMessage')} {t('rewardMessage')}
              </AlertDescription>
            </Alert>
          )}

          {/* Wallet Connection Warning */}
          {!isConnected && (
            <Alert className="border-icp-blue bg-blue-50">
              <AlertCircle className="h-4 w-4 text-icp-blue" />
              <AlertDescription className="text-icp-blue">
                {t('walletRequired')}
              </AlertDescription>
            </Alert>
          )}

          {/* Quest Map */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-icp-blue flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              {t('mapTitle')}
            </h3>
            <div className="relative w-full h-[400px] rounded-lg overflow-hidden border-2 border-icp-blue">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2876.8234567890123!2d18.6745!3d44.5389!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x475e8b0c0c0c0c0d%3A0x1234567890abcdef!2zxaBldGFsacWhdGUgU2xhbmEgQmFuamEsIFR1emxh!5e0!3m2!1sen!2sba!4v1234567890123!5m2!1sen!2sba"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Quest Map"
              />
              {/* Placeholder markers overlay */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="bg-white/90 px-4 py-2 rounded-lg shadow-lg border-2 border-icp-blue">
                  <p className="text-sm text-icp-blue font-semibold">
                    {language === 'english' && 'Quest locations coming soon'}
                    {language === 'bosnian' && 'Lokacije potrage uskoro'}
                    {language === 'turkish' && 'Görev konumları yakında'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* QR Scanner Section */}
          <div className="space-y-4">
            {!showScanner ? (
              <Button
                onClick={handleOpenScanner}
                className="w-full bg-icp-blue hover:bg-icp-blue/90 border-2 border-icp-blue text-white"
                size="lg"
              >
                <Camera className="h-5 w-5 mr-2" />
                {t('scanLocation')}
              </Button>
            ) : (
              <div className="space-y-4">
                {/* Scanner Header */}
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-icp-blue flex items-center gap-2">
                    <Camera className="h-5 w-5" />
                    {t('scanLocation')}
                  </h3>
                  <Button
                    onClick={handleCloseScanner}
                    variant="outline"
                    size="sm"
                    className="border-2 border-icp-blue hover:bg-icp-blue hover:text-white"
                  >
                    <X className="h-4 w-4 mr-2" />
                    {t('closeScanner')}
                  </Button>
                </div>

                {/* Camera Preview */}
                {isSupported !== false && (
                  <>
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
                          {language === 'english' && 'Scanning...'}
                          {language === 'bosnian' && 'Skeniranje...'}
                          {language === 'turkish' && 'Taranıyor...'}
                        </div>
                      )}
                      
                      {!isActive && !error && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                          <div className="text-white text-center">
                            <Camera className="h-12 w-12 mx-auto mb-2" />
                            <p>
                              {language === 'english' && 'Camera is not active'}
                              {language === 'bosnian' && 'Kamera nije aktivna'}
                              {language === 'turkish' && 'Kamera aktif değil'}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Error Display */}
                    {error && (
                      <Alert variant="destructive" className="border-destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          {error.type === 'permission' && (
                            language === 'english' ? 'Camera permission denied. Please allow camera access.' :
                            language === 'bosnian' ? 'Dozvola za kameru odbijena. Molimo dozvolite pristup kameri.' :
                            'Kamera izni reddedildi. Lütfen kamera erişimine izin verin.'
                          )}
                          {error.type === 'not-found' && (
                            language === 'english' ? 'No camera found on this device.' :
                            language === 'bosnian' ? 'Kamera nije pronađena na ovom uređaju.' :
                            'Bu cihazda kamera bulunamadı.'
                          )}
                          {error.type === 'not-supported' && (
                            language === 'english' ? 'Camera is not supported on this browser.' :
                            language === 'bosnian' ? 'Kamera nije podržana na ovom pregledniku.' :
                            'Kamera bu tarayıcıda desteklenmiyor.'
                          )}
                          {error.type === 'unknown' && `${language === 'english' ? 'An error occurred' : language === 'bosnian' ? 'Došlo je do greške' : 'Bir hata oluştu'}: ${error.message}`}
                        </AlertDescription>
                        <Button
                          onClick={retry}
                          variant="outline"
                          size="sm"
                          className="mt-2 border-icp-blue hover:bg-icp-blue hover:text-white"
                        >
                          <RotateCw className="h-4 w-4 mr-2" />
                          {getTranslation(language, 'retry')}
                        </Button>
                      </Alert>
                    )}

                    {/* Camera Controls */}
                    <div className="flex gap-2">
                      <Button
                        onClick={startScanning}
                        disabled={!canStartScanning || isActive}
                        className="flex-1 bg-icp-blue hover:bg-icp-blue/90 border-2 border-icp-blue text-white"
                      >
                        {isLoading ? getTranslation(language, 'loading') : t('startScanning')}
                      </Button>
                      <Button
                        onClick={stopScanning}
                        disabled={isLoading || !isActive}
                        variant="outline"
                        className="flex-1 border-2 border-icp-blue hover:bg-icp-blue hover:text-white"
                      >
                        {t('stopScanning')}
                      </Button>
                    </div>
                  </>
                )}

                {isSupported === false && (
                  <Alert variant="destructive" className="border-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      {language === 'english' && 'Camera is not supported on this device or browser.'}
                      {language === 'bosnian' && 'Kamera nije podržana na ovom uređaju ili pregledniku.'}
                      {language === 'turkish' && 'Kamera bu cihazda veya tarayıcıda desteklenmiyor.'}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}
          </div>

          {/* Discovered Locations */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-icp-blue flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                {t('discoveredTitle')}
              </h3>
              <Badge variant="secondary" className="border border-icp-blue text-icp-blue">
                {discoveredLocations.length}
              </Badge>
            </div>

            {discoveredLocations.length === 0 ? (
              <div className="text-center py-8 text-foreground border-2 border-icp-blue rounded-lg">
                {t('noDiscoveries')}
              </div>
            ) : (
              <div className="grid gap-3">
                {discoveredLocations.map((location, index) => (
                  <div
                    key={index}
                    className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border-2 border-icp-blue"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin className="h-4 w-4 text-icp-blue" />
                          <span className="font-semibold text-icp-blue">
                            {language === 'english' && `Location ${index + 1}`}
                            {language === 'bosnian' && `Lokacija ${index + 1}`}
                            {language === 'turkish' && `Konum ${index + 1}`}
                          </span>
                        </div>
                        <div className="text-sm text-foreground font-mono break-all">
                          {location}
                        </div>
                      </div>
                      <Gift className="h-5 w-5 text-icp-purple flex-shrink-0 ml-2" />
                    </div>
                    <div className="mt-3 pt-3 border-t border-icp-blue/20">
                      <p className="text-xs text-icp-blue font-semibold">
                        {t('rewardMessage')}
                      </p>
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
