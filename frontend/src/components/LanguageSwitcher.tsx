import { useLanguage } from '../contexts/LanguageContext';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Globe } from 'lucide-react';

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  const languages = [
    { code: 'english' as const, label: 'English', flag: '🇬🇧' },
    { code: 'bosnian' as const, label: 'Bosanski', flag: '🇧🇦' },
    { code: 'turkish' as const, label: 'Türkçe', flag: '🇹🇷' },
  ];

  const currentLanguage = languages.find(lang => lang.code === language);

  const getLanguageTextColor = (langCode: string) => {
    if (langCode === 'bosnian') {
      return 'text-icp-blue';
    }
    return 'text-black';
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="sm"
          className="border-2 border-icp-blue hover:bg-icp-blue hover:text-white gap-2"
        >
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline">{currentLanguage?.flag} {currentLanguage?.label}</span>
          <span className="sm:hidden">{currentLanguage?.flag}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="bg-white/80 backdrop-blur-sm border-2 border-icp-blue rounded-xl shadow-md"
      >
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => setLanguage(lang.code)}
            className={`cursor-pointer font-bold rounded-xl p-2 transition-all ease-in-out duration-300 ${
              language === lang.code ? 'bg-icp-blue text-white' : getLanguageTextColor(lang.code)
            }`}
          >
            <span className="mr-2">{lang.flag}</span>
            {lang.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
