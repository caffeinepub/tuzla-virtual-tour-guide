import { useEffect, useRef } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useGetWelcomeHeadline } from '../hooks/useQueries';

const tourismImages = [
  { src: '/assets/pic1.jpg', alt: 'Pannonian Lakes - The most popular tourist attraction in Tuzla' },
  { src: '/assets/pic2.jpg', alt: 'City Park with the Statue of Tvrtko I Kotromanić' },
  { src: '/assets/pic3_saltsquare.jpg', alt: 'The Freedom Square and The Salt Square' },
  { src: '/assets/pic4banja.jpg', alt: 'Slana Banja Park - Spacious and structured park' },
  { src: '/assets/pic5ilincica.jpg', alt: 'Ilinčica - The lungs of the city' },
  { src: '/assets/pic6.jpg', alt: 'House of Sport RSD Sloboda and Monument of the Husino Miner' },
  { src: '/assets/pic7.jpg', alt: 'The House of Literature and The House of the Bosnian Language' },
  { src: '/assets/pic8.jpg', alt: 'Ride on the Touristic Train and Pannonian Lakes activities' },
];

export function ImageGallery() {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const { language } = useLanguage();
  const { data: welcomeHeadline } = useGetWelcomeHeadline();

  useEffect(() => {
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

  // Get the appropriate headline text based on language
  const getHeadlineText = () => {
    if (!welcomeHeadline) {
      // Fallback text if backend data is not available
      if (language === 'bosnian') return 'Dobrodošli u Tuzlu';
      if (language === 'turkish') return "Tuzla'ya Hoş Geldiniz";
      return 'Welcome to Tuzla';
    }
    
    if (language === 'bosnian') return welcomeHeadline.bosnian;
    if (language === 'turkish') return welcomeHeadline.turkish;
    return welcomeHeadline.english;
  };

  return (
    <div className="w-full">
      {/* Welcome Headline */}
      <div className="container max-w-7xl mx-auto px-4 pt-12 pb-6">
        <h1 
          className="text-4xl md:text-5xl lg:text-6xl font-bold text-blue-600 text-center"
          style={{ fontFamily: '"Comic Sans MS", "Comic Sans", cursive' }}
        >
          {getHeadlineText()}
        </h1>
      </div>

      {/* Image Gallery */}
      <div className="container max-w-7xl mx-auto px-4 py-8 space-y-6">
        {tourismImages.map((image, index) => (
          <div
            key={index}
            className="gallery-image opacity-0 transition-all duration-700 ease-out"
            style={{ transitionDelay: `${index * 50}ms` }}
          >
            <img
              src={image.src}
              alt={image.alt}
              className="w-full h-auto object-cover rounded-xl shadow-2xl hover:shadow-3xl transition-shadow duration-300"
              loading={index < 2 ? 'eager' : 'lazy'}
            />
          </div>
        ))}
      </div>

      {/* Footer */}
      <footer className="mt-16 border-t border-border bg-card">
        <div className="container max-w-7xl mx-auto px-4 py-8">
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <span>© 2025. Built with</span>
              <span className="text-destructive">❤</span>
              <span>using</span>
              <a
                href="https://caffeine.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary hover:underline"
              >
                caffeine.ai
              </a>
            </div>
            <p className="text-xs text-muted-foreground">
              Experience the beauty and culture of Tuzla, Bosnia and Herzegovina
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
