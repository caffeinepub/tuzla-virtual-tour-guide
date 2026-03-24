import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useSaveCallerUserProfile } from '../hooks/useQueries';
import { Language } from '../backend';

type LanguageType = 'english' | 'bosnian' | 'turkish';

interface LanguageContextType {
  language: LanguageType;
  setLanguage: (lang: LanguageType) => void;
  isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading } = useGetCallerUserProfile();
  const { mutate: saveProfile } = useSaveCallerUserProfile();
  
  const [language, setLanguageState] = useState<LanguageType>(() => {
    const stored = localStorage.getItem('tuzla-language');
    return (stored as LanguageType) || 'english';
  });

  // Sync with user profile when authenticated
  useEffect(() => {
    if (identity && !identity.getPrincipal().isAnonymous() && userProfile) {
      const profileLang = userProfile.language === Language.english ? 'english' :
                         userProfile.language === Language.bosnian ? 'bosnian' : 'turkish';
      setLanguageState(profileLang);
      localStorage.setItem('tuzla-language', profileLang);
    }
  }, [userProfile, identity]);

  const setLanguage = (lang: LanguageType) => {
    setLanguageState(lang);
    localStorage.setItem('tuzla-language', lang);

    // Update backend if authenticated
    if (identity && !identity.getPrincipal().isAnonymous() && userProfile) {
      const backendLang = lang === 'english' ? Language.english :
                         lang === 'bosnian' ? Language.bosnian : Language.turkish;
      
      saveProfile({
        ...userProfile,
        language: backendLang,
      });
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, isLoading: profileLoading }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
