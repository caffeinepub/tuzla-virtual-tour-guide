import { useOisyWallet } from '../contexts/OisyWalletContext';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { MapView } from './MapView';
import { AIGuideChat } from './AIGuideChat';
import { QuestGameView } from './QuestGameView';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Wallet, AlertCircle, RefreshCw, ArrowUpRight, ArrowDownLeft, Clock, BookOpen } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { useEffect, useRef, useState } from 'react';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { useGetHistoryContent } from '../hooks/useQueries';
import { Language } from '../backend';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../lib/translations';

interface TabContentProps {
  activeTab: string;
}

const galleryImages = [
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0001.webp', alt: 'Tuzla Gradski Vodič - Naslovnica' },
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0004.webp', alt: 'Panonska jezera' },
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0005.webp', alt: 'Vožnja turističkim vozićem' },
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0006.webp', alt: 'Gradski park sa spomenikom Tvrtka i Kotromaniću' },
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0007.webp', alt: 'Trg slobode i Soni trg' },
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0008.webp', alt: 'Slana banja' },
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0009.webp', alt: 'Ilinčica' },
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0010.webp', alt: 'Atelje Ismet Mujezinović i Međunarodna galerija portreta' },
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0011.webp', alt: 'Kuća sporta RSD Sloboda i Spomenik husinskom rudaru' },
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0012.webp', alt: 'Dom književnosti i Kuća bosanskog jezika' },
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0014.webp', alt: 'Top lokacije za fotografisanje i uspomenu' },
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0015.webp', alt: 'Panonska slana jezera sa slapovima i Careva česma' },
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0016.webp', alt: 'Kalendar događaja i manifestacija' },
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0017.webp', alt: 'Kalendar događaja - nastavak' },
  { src: '/assets/GRADSKI-VODIČ-TUZLA_page-0018.webp', alt: 'Panonska jezera - panorama' },
];

const hotelImages = [
  { src: '/assets/Hotel1.jpg', alt: 'Hotel Salis' },
  { src: '/assets/Hotel2.jpg', alt: 'Hotel Grand and Hotel Mellain' },
  { src: '/assets/Hoteli3.jpg', alt: 'Hotel Vertigos and Hotel Soni Lux' },
  { src: '/assets/hotel4.jpg', alt: 'Hotel Tehnograd and Hotel Golden Tours' },
  { src: '/assets/Hotels5.jpg', alt: 'Motel Anvers, Motel L\'Amour, and Pansion' },
  { src: '/assets/Hotel6.jpg', alt: 'Hotel Golden Star and Lječilište Aqua Bristol' },
];

const accommodationImages = [
  { src: '/assets/jecmistekodtome.jpg', alt: 'Ječmište kod Tome' },
  { src: '/assets/mirisdunja.jpg', alt: 'Miris Dunja' },
  { src: '/assets/kipovi.jpg', alt: 'Kipovi' },
  { src: '/assets/vilaberta.jpg', alt: 'Vila Berta' },
  { src: '/assets/restorani.jpg', alt: 'Restorani' },
  { src: '/assets/ilincica.jpg', alt: 'Ilinčica' },
  { src: '/assets/Photosites.jpg', alt: 'Photo Sites' },
  { src: '/assets/HOTELS AND RENTALS_20260124_162651_0000.png', alt: 'Hotels and Rentals QR Code' },
  { src: '/assets/last.jpg', alt: 'Important Contacts' },
];

function HistoryView() {
  const { language } = useLanguage();
  
  const backendLanguage = 
    language === 'english' ? Language.english :
    language === 'bosnian' ? Language.bosnian :
    Language.turkish;

  const { data: historyContent, isLoading, error } = useGetHistoryContent(backendLanguage);

  // Fallback content for each language
  const fallbackContent = {
    english: `Tuzla is one of the oldest inhabited urban areas in Bosnia and Herzegovina, with a history that spans more than 6,000 years. Archaeological evidence suggests that the region was settled during the Neolithic period, with early communities drawn to the area's abundant natural resources, particularly its salt deposits. The name "Tuzla" itself is derived from the Turkish word "tuz," meaning salt, reflecting the mineral's central role in the city's identity and economy throughout history.

During the Roman era, Tuzla was known as a significant settlement, benefiting from its strategic location along trade routes. The Romans exploited the salt mines, which became a vital source of wealth and trade. This period laid the foundation for Tuzla's development as a commercial and cultural hub in the region.

In the medieval period, Tuzla continued to thrive under various rulers, including the Kingdom of Bosnia. The city's salt production remained its economic backbone, attracting merchants and settlers from across the Balkans. The medieval town was fortified, and its importance grew as a center of trade and administration.

The Ottoman Empire's conquest of Bosnia in the 15th century marked a new chapter in Tuzla's history. Under Ottoman rule, the city expanded significantly, with the construction of mosques, bridges, and public baths. The Ottomans further developed the salt industry, and Tuzla became one of the most important economic centers in the region. The city's multicultural character began to take shape during this period, as people of different ethnicities and religions coexisted and contributed to its vibrant cultural life.

The Austro-Hungarian period, beginning in 1878, brought modernization to Tuzla. The empire invested in infrastructure, including railways and industrial facilities, which transformed the city into a modern industrial center. The salt industry was modernized, and new industries, such as coal mining and chemical production, emerged. This era also saw the development of educational and cultural institutions, further enhancing Tuzla's status as a regional hub.

The 20th century was a time of profound change and challenge for Tuzla. After World War I, the city became part of the Kingdom of Yugoslavia. During World War II, Tuzla was occupied by Axis forces, and the local population endured significant hardships. The post-war period saw Tuzla become part of socialist Yugoslavia, where it experienced rapid industrialization and urbanization. The city's population grew, and it became a major center for coal mining, chemical production, and power generation.

The breakup of Yugoslavia in the early 1990s and the subsequent Bosnian War brought immense suffering to Tuzla. Despite being surrounded by conflict, the city remained a symbol of multiculturalism and tolerance. One of the most tragic events of the war occurred on May 25, 1995, when a shell struck the city center, killing 71 people, mostly young civilians. This massacre, known as the Tuzla Massacre, remains one of the darkest moments in the city's history.

In the post-war period, Tuzla has worked to rebuild and recover. The city has focused on economic development, cultural preservation, and fostering a spirit of reconciliation. Today, Tuzla is known for its vibrant cultural scene, its historic salt lakes, and its commitment to diversity and coexistence. The city's resilience and determination to move forward while honoring its past make it a unique and inspiring place.

Tuzla stands today as a symbol of resilience, coexistence, and continuity.`,
    bosnian: `Tuzla – Grad soli

Tuzla je jedno od najstarijih kontinuirano naseljenih urbanih područja u Bosni i Hercegovini, s historijom dužom od 6.000 godina. Sam naziv grada potiče od turske riječi tuz („so"), što jasno ukazuje na prirodni resurs koji je od prahistorije do danas oblikovao njegovu sudbinu.

Drevni počeci

Život ljudi na području Tuzle seže u neolitski period (oko 5500–4500. godine p.n.e.). Arheološka istraživanja u Gornjoj Tuzli otkrivaju dokaze o organizovanoj proizvodnji soli, što ovaj kraj čini jednim od najranijih poznatih centara eksploatacije soli u Evropi. So je bila ključna za konzerviranje hrane i trgovinu, dajući naselju rani ekonomski značaj.

Rimska i srednjovjekovna Tuzla

Tokom rimske vladavine, naselje je bilo poznato pod imenom Ad Salinas („kod solana"), što jasno govori o njegovoj strateškoj i ekonomskoj važnosti unutar rimske provincije Panonije.

U srednjem vijeku, Tuzla postaje dio bosanske države, nastavljajući razvoj oko izvora slane vode i važnih trgovačkih puteva.

Osmanska era (15–19. vijek)

Dolazak Osmanlija u 15. vijeku označava prekretnicu u razvoju Tuzle. Grad doživljava značajan urbani i kulturni procvat. Izgrađene su džamije, hamami, mostovi i karavansaraji, a so ostaje glavni izvor prihoda. Tuzla postaje važan trgovački i administrativni centar u Bosanskom ejaletu.

Austro-ugarska uprava (1878–1918)

Okupacija Bosne i Hercegovine od strane Austro-Ugarske 1878. godine donosi modernizaciju. Izgrađena je željeznička pruga, otvorene su moderne škole, bolnice i industrijski objekti. Solana se modernizuje, a počinje i eksploatacija uglja, što postavlja temelje industrijskog razvoja Tuzle.

20. vijek – Jugoslavija i rat

Nakon Prvog svjetskog rata, Tuzla postaje dio Kraljevine Jugoslavije, a zatim i socijalističke Jugoslavije. Grad doživljava brzu industrijalizaciju – razvijaju se termoelektrane, hemijska industrija i rudarstvo. Tuzla postaje jedan od najvažnijih industrijskih centara u regiji.

Raspad Jugoslavije i rat u Bosni i Hercegovini (1992–1995) donose teške trenutke. Uprkos okruženju ratom, Tuzla ostaje simbol multikulturalnosti i tolerancije. Najtrагičniji događaj desio se 25. maja 1995. godine, kada je granata pogodila centar grada, usmrtivši 71 osobu, uglavnom mlade civile. Ovaj masakr ostaje jedna od najtamnijih stranica u historiji grada.

Tuzla danas

U poslijeratnom periodu, Tuzla se fokusira na obnovu, ekonomski razvoj i očuvanje kulturne baštine. Grad je poznat po svojim historijskim slanim jezerima, živoj kulturnoj sceni i predanosti raznolikosti i suživotu. Tuzla danas stoji kao simbol otpornosti, koegzistencije i kontinuiteta.`,
    turkish: `Tuzla – Tuz Şehri

Tuzla, Bosna-Hersek'in en eski sürekli yerleşim yerlerinden biridir ve 6.000 yılı aşkın bir tarihe sahiptir. Şehrin adı, Türkçe "tuz" kelimesinden türetilmiştir ve bu doğal kaynak, tarih öncesi dönemlerden günümüze kadar şehrin kaderini şekillendirmiştir.

Antik Başlangıçlar

Tuzla bölgesinde insan yaşamı Neolitik döneme (yaklaşık MÖ 5500-4500) kadar uzanmaktadır. Yukarı Tuzla'daki arkeolojik araştırmalar, organize tuz üretiminin kanıtlarını ortaya koymaktadır ve bu bölgeyi Avrupa'daki en eski bilinen tuz üretim merkezlerinden biri yapmaktadır. Tuz, gıda muhafazası ve ticaret için hayati önem taşıyordu ve yerleşime erken ekonomik önem kazandırdı.

Roma ve Ortaçağ Tuzla'sı

Tokom rimske vladavine, naselje je bilo poznato pod imenom Ad Salinas ("tuzlaların yanında") adıyla biliniyordu ve bu, Pannonia Roma eyaleti içindeki stratejik ve ekonomik önemini açıkça gösteriyordu.

Ortaçağ'da Tuzla, Bosna devletinin bir parçası haline geldi ve tuzlu su kaynakları ile önemli ticaret yolları etrafında gelişmeye devam etti.

Osmanlı Dönemi (15-19. yüzyıl)

15. yüzyılda Osmanlıların gelişi, Tuzla'nın gelişiminde bir dönüm noktası oldu. Şehir önemli bir kentsel ve kültürel gelişme yaşadı. Camiler, hamamlar, köprüler ve kervansaraylar inşa edildi ve tuz ana gelir kaynağı olmaya devam etti. Tuzla, Bosna Eyaleti'nde önemli bir ticaret ve idari merkez haline geldi.

Avusturya-Macaristan Yönetimi (1878-1918)

1878'de Avusturya-Macaristan'ın Bosna-Hersek'i işgali modernleşmeyi getirdi. Demiryolu hattı inşa edildi, modern okullar, hastaneler ve endüstriyel tesisler açıldı. Tuzla modernleştirildi ve kömür madenciliği başladı, bu da Tuzla'nın endüstriyel gelişiminin temellerini attı.

20. Yüzyıl – Yugoslavya ve Savaş

Birinci Dünya Savaşı'ndan sonra Tuzla, Yugoslavya Krallığı'nın bir parçası oldu ve ardından sosyalist Yugoslavya'nın. Şehir hızlı bir sanayileşme yaşadı - termik santraller, kimya endüstrisi ve madencilik gelişti. Tuzla, bölgenin en önemli endüstriyel merkezlerinden biri haline geldi.

Yugoslavya'nın dağılması ve Bosna-Hersek Savaşı (1992-1995) zor zamanlar getirdi. Savaşla çevrili olmasına rağmen, Tuzla çok kültürlülük ve hoşgörünün sembolü olmaya devam etti. En trajik olay 25 Mayıs 1995'te meydana geldi; şehir merkezine düşen bir top mermisi çoğunluğu genç siviller olmak üzere 71 kişinin ölümüne neden oldu. Bu katliam, şehir tarihinin en karanlık sayfalarından biri olmaya devam etmektedir.

Bugünkü Tuzla

Savaş sonrası dönemde Tuzla, yeniden inşa, ekonomik kalkınma ve kültürel mirasın korunmasına odaklandı. Şehir, tarihi tuzlu gölleri, canlı kültürel sahnesi ve çeşitlilik ile bir arada yaşama bağlılığıyla tanınmaktadır. Tuzla bugün direnç, bir arada yaşama ve sürekliliğin sembolü olarak durmaktadır.`,
  };

  const displayContent = historyContent || fallbackContent[language];

  // Chapter subtitles to be styled in bold blue
  const chapterSubtitles = [
    'The Austro-Hungarian Period',
    'The 20th Century',
    'Ottoman Empire',
    'The Medieval Period',
    'Roman Era',
    // Bosnian equivalents
    'Austro-ugarska uprava',
    '20. vijek',
    'Osmanska era',
    'Rimska i srednjovjekovna Tuzla',
    // Turkish equivalents
    'Avusturya-Macaristan Yönetimi',
    '20. Yüzyıl',
    'Osmanlı Dönemi',
    'Roma ve Ortaçağ Tuzla\'sı',
  ];

  // Function to check if a section is a chapter subtitle
  const isChapterSubtitle = (text: string): boolean => {
    const trimmedText = text.trim();
    return chapterSubtitles.some(subtitle => 
      trimmedText.includes(subtitle) || subtitle.includes(trimmedText)
    );
  };

  // Function to render content with proper formatting
  const renderContent = (content: string) => {
    // Split by double newlines to get paragraphs
    const sections = content.split('\n\n');
    
    // Track paragraph count (excluding headings)
    let paragraphCount = 0;
    
    return sections.map((section, index) => {
      const trimmedSection = section.trim();
      
      // Check if this is a main heading (short line, possibly bold, no periods)
      const isMainHeading = trimmedSection.length < 100 && !trimmedSection.includes('.') && 
                           (trimmedSection.includes('–') || trimmedSection.includes('Grad soli') || 
                            trimmedSection.includes('Tuz Şehri'));
      
      // Check if this is a chapter subtitle
      const isChapterTitle = isChapterSubtitle(trimmedSection);
      
      if (isMainHeading) {
        return (
          <h3 key={index} className="text-xl font-bold text-black mt-8 mb-4">
            {trimmedSection}
          </h3>
        );
      }
      
      if (isChapterTitle) {
        return (
          <h4 key={index} className="text-lg font-bold text-icp-blue mt-6 mb-3">
            {trimmedSection}
          </h4>
        );
      }
      
      // Increment paragraph count for non-heading sections
      paragraphCount++;
      const currentParagraphNumber = paragraphCount;
      
      // Check if this is the 5th or 8th paragraph
      const isBoldParagraph = currentParagraphNumber === 5 || currentParagraphNumber === 8;
      
      // Regular paragraph
      return (
        <p 
          key={index} 
          className={`text-black leading-loose text-justify mb-6 ${isBoldParagraph ? 'font-bold' : ''}`}
        >
          {trimmedSection}
        </p>
      );
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl bg-white">
      <Card className="bg-white border-2 border-icp-blue">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-icp-blue">
            <BookOpen className="h-6 w-6" />
            {getTranslation(language, 'history')}
          </CardTitle>
          <CardDescription className="text-black text-xl font-bold">
            {language === 'english' && 'Discover the rich history of Tuzla'}
            {language === 'bosnian' && 'Otkrijte bogatu historiju Tuzle'}
            {language === 'turkish' && 'Tuzla\'nın zengin tarihini keşfedin'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[600px] pr-4">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-black">{getTranslation(language, 'loading')}</p>
              </div>
            ) : (
              <div className="prose prose-blue max-w-none">
                {renderContent(displayContent)}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

function GalleryView() {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const [imagesLoaded, setImagesLoaded] = useState(false);

  useEffect(() => {
    setImagesLoaded(true);

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
          }
        });
      },
      { threshold: 0.1, rootMargin: '50px' }
    );

    const images = document.querySelectorAll('.gallery-image');
    images.forEach((img) => observerRef.current?.observe(img));

    return () => {
      observerRef.current?.disconnect();
    };
  }, []);

  return (
    <div className="w-full bg-white">
      <div className="container max-w-7xl mx-auto px-4 py-8 space-y-8 bg-white">
        <div className="text-center space-y-2 mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-icp-blue">
            Tuzla City Guide Gallery
          </h2>
          <p className="text-foreground text-lg max-w-2xl mx-auto">
            Explore the complete city guide with detailed information about Tuzla's attractions
          </p>
        </div>

        <div className="space-y-6">
          {galleryImages.map((image, index) => (
            <div
              key={index}
              className={`gallery-image transition-all duration-700 ease-out ${imagesLoaded ? 'opacity-0' : ''}`}
              style={{ transitionDelay: `${index * 50}ms` }}
            >
              <div className="relative overflow-hidden rounded-xl shadow-2xl hover:shadow-3xl transition-shadow duration-300 bg-white border-2 border-icp-blue">
                <img
                  src={image.src}
                  alt={image.alt}
                  className="w-full h-auto object-cover"
                  loading={index < 2 ? 'eager' : 'lazy'}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white/60 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function HotelsView() {
  const [imagesVisible, setImagesVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setImagesVisible(true);
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
          }
        });
      },
      { threshold: 0.1, rootMargin: '50px' }
    );

    const images = document.querySelectorAll('.hotel-image');
    images.forEach((img) => observer.observe(img));

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div className="w-full bg-white" ref={containerRef}>
      <div className="container max-w-7xl mx-auto px-4 py-8 space-y-8 bg-white">
        {imagesVisible && (
          <div className="space-y-6">
            {hotelImages.map((image, index) => (
              <div
                key={`${image.src}-${index}`}
                className="hotel-image opacity-0 transition-all duration-700 ease-out"
                style={{ transitionDelay: `${index * 50}ms` }}
              >
                <div className="relative overflow-hidden rounded-xl shadow-2xl hover:shadow-3xl transition-shadow duration-300 bg-white border-2 border-icp-blue">
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="w-full h-auto object-cover"
                    loading={index < 2 ? 'eager' : 'lazy'}
                    onLoad={(e) => {
                      const parent = e.currentTarget.closest('.hotel-image');
                      if (parent) {
                        parent.classList.add('animate-in');
                      }
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white/60 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AccommodationView() {
  const [imagesVisible, setImagesVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setImagesVisible(true);
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
          }
        });
      },
      { threshold: 0.1, rootMargin: '50px' }
    );

    const images = document.querySelectorAll('.accommodation-image');
    images.forEach((img) => observer.observe(img));

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div className="w-full bg-white" ref={containerRef}>
      <div className="container max-w-7xl mx-auto px-4 py-8 space-y-8 bg-white">
        {imagesVisible && (
          <div className="space-y-6">
            {accommodationImages.map((image, index) => (
              <div
                key={`${image.src}-${index}`}
                className="accommodation-image opacity-0 transition-all duration-700 ease-out"
                style={{ transitionDelay: `${index * 50}ms` }}
              >
                <div className="relative overflow-hidden rounded-xl shadow-2xl hover:shadow-3xl transition-shadow duration-300 bg-white border-2 border-icp-blue">
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="w-full h-auto object-cover"
                    loading={index < 2 ? 'eager' : 'lazy'}
                    onLoad={(e) => {
                      const parent = e.currentTarget.closest('.accommodation-image');
                      if (parent) {
                        parent.classList.add('animate-in');
                      }
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white/60 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function WalletView() {
  const { language } = useLanguage();
  const { 
    isConnected, 
    walletAddress, 
    icpBalance, 
    transactions,
    isConnecting, 
    isLoadingBalance,
    error, 
    connectWallet, 
    disconnectWallet,
    refreshBalance
  } = useOisyWallet();
  const { identity } = useInternetIdentity();
  const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();

  const truncateAddress = (address: string) => {
    if (address.length <= 16) return address;
    return `${address.slice(0, 8)}...${address.slice(-8)}`;
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString(language === 'turkish' ? 'tr-TR' : language === 'bosnian' ? 'bs-BA' : 'en-US');
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl bg-white">
      <Card className="bg-white border-2 border-icp-blue">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-icp-blue">
            <Wallet className="h-6 w-6" />
            {getTranslation(language, 'wallet')}
          </CardTitle>
          <CardDescription className="text-foreground">
            {language === 'english' && 'Connect your OISY wallet to manage your ICP balance and view transaction history securely.'}
            {language === 'bosnian' && 'Povežite svoj OISY novčanik za upravljanje ICP stanjem i pregled historije transakcija.'}
            {language === 'turkish' && 'ICP bakiyenizi yönetmek ve işlem geçmişini görüntülemek için OISY cüzdanınızı bağlayın.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!isAuthenticated ? (
            <Alert className="border-icp-blue">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-foreground">
                {language === 'english' && 'Please login to access this feature'}
                {language === 'bosnian' && 'Molimo prijavite se za pristup ovoj funkciji'}
                {language === 'turkish' && 'Bu özelliğe erişmek için lütfen giriş yapın'}
              </AlertDescription>
            </Alert>
          ) : !isConnected ? (
            <div className="space-y-4">
              <div className="flex justify-center">
                <Button
                  onClick={connectWallet}
                  disabled={isConnecting}
                  className="bg-white hover:bg-white/90 border-2 border-solid border-icp-blue text-icp-blue font-bold hover:text-icp-blue shadow-md transition-all px-8 py-6 text-lg"
                  size="lg"
                >
                  <Wallet className="h-5 w-5 mr-2" />
                  <span className="font-bold">
                    {isConnecting ? getTranslation(language, 'loading') : 'Connect'}
                  </span>
                </Button>
              </div>
              
              <div className="text-sm text-foreground text-center p-4 bg-muted rounded-lg border-2 border-icp-blue">
                {language === 'english' && 'Connect your wallet to view balance and transaction history'}
                {language === 'bosnian' && 'Povežite novčanik za pregled stanja i historije transakcija'}
                {language === 'turkish' && 'Bakiye ve işlem geçmişini görüntülemek için cüzdanınızı bağlayın'}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Wallet Address */}
              <div className="p-4 bg-muted rounded-lg space-y-2 border-2 border-icp-blue">
                <div className="text-sm text-foreground">{getTranslation(language, 'walletAddress')}</div>
                <div className="font-mono text-sm break-all text-foreground">{truncateAddress(walletAddress || '')}</div>
              </div>
              
              {/* ICP Balance */}
              <div className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg space-y-2 border-2 border-icp-blue">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-foreground">{getTranslation(language, 'icpBalance')}</div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={refreshBalance}
                    disabled={isLoadingBalance}
                    className="border border-icp-blue hover:bg-icp-blue hover:text-white"
                  >
                    <RefreshCw className={`h-4 w-4 ${isLoadingBalance ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
                <div className="text-3xl font-bold text-icp-blue">{icpBalance} ICP</div>
              </div>

              {/* Transaction History */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-icp-blue">
                    {getTranslation(language, 'transactionHistory')}
                  </h3>
                  <Badge variant="secondary" className="border border-icp-blue text-icp-blue">{transactions.length}</Badge>
                </div>

                {transactions.length === 0 ? (
                  <div className="text-center py-8 text-foreground border-2 border-icp-blue rounded-lg">
                    {getTranslation(language, 'noTransactions')}
                  </div>
                ) : (
                  <ScrollArea className="h-[300px] rounded-md border-2 border-icp-blue">
                    <div className="p-4 space-y-4">
                      {transactions.map((tx) => (
                        <div key={tx.id} className="space-y-2">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              {tx.type === 'send' ? (
                                <ArrowUpRight className="h-4 w-4 text-red-500" />
                              ) : (
                                <ArrowDownLeft className="h-4 w-4 text-green-500" />
                              )}
                              <div>
                                <div className="font-medium text-foreground">
                                  {tx.type === 'send' 
                                    ? (language === 'english' ? 'Sent' : language === 'bosnian' ? 'Poslano' : 'Gönderildi')
                                    : (language === 'english' ? 'Received' : language === 'bosnian' ? 'Primljeno' : 'Alındı')
                                  }
                                </div>
                                <div className="text-sm text-foreground flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {formatTimestamp(tx.timestamp)}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className={`font-semibold ${tx.type === 'send' ? 'text-red-500' : 'text-green-500'}`}>
                                {tx.type === 'send' ? '-' : '+'}{tx.amount} ICP
                              </div>
                              <Badge variant={tx.status === 'completed' ? 'default' : tx.status === 'pending' ? 'secondary' : 'destructive'} className="border border-icp-blue">
                                {tx.status}
                              </Badge>
                            </div>
                          </div>
                          <Separator className="bg-icp-blue" />
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </div>

              {/* Disconnect Button */}
              <Button
                onClick={disconnectWallet}
                variant="outline"
                className="w-full border-2 border-icp-blue hover:bg-icp-blue hover:text-white"
              >
                {getTranslation(language, 'disconnect')}
              </Button>
            </div>
          )}

          {error && (
            <Alert variant="destructive" className="border-destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-foreground">
                {language === 'english' && `Wallet connection error: ${error}`}
                {language === 'bosnian' && `Greška pri povezivanju novčanika: ${error}`}
                {language === 'turkish' && `Cüzdan bağlantı hatası: ${error}`}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function TabContent({ activeTab }: TabContentProps) {
  if (activeTab === 'history') {
    return <HistoryView />;
  }

  if (activeTab === 'maps') {
    return <MapView />;
  }

  if (activeTab === 'wallet') {
    return <WalletView />;
  }

  if (activeTab === 'ai-guide') {
    return <AIGuideChat />;
  }

  if (activeTab === 'hotels') {
    return <HotelsView />;
  }

  if (activeTab === 'accommodation') {
    return <AccommodationView />;
  }

  if (activeTab === 'gallery') {
    return <GalleryView />;
  }

  if (activeTab === 'quest-game') {
    return <QuestGameView />;
  }

  return null;
}
