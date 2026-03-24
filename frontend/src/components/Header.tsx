import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from './ui/button';
import { useQueryClient } from '@tanstack/react-query';
import { Alert, AlertDescription } from './ui/alert';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../lib/translations';

interface HeaderProps {
  onMenuClick: () => void;
  isSidebarOpen: boolean;
}

export function Header({ onMenuClick, isSidebarOpen }: HeaderProps) {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const { language } = useLanguage();

  const isAuthenticated = !!identity;
  const disabled = loginStatus === 'logging-in';

  const handleAuth = async () => {
    setError(null);
    
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (err: any) {
        console.error('Login error:', err);
        if (err.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        } else {
          setError('Authentication failed. Please try again.');
        }
      }
    }
  };

  const buttonText = loginStatus === 'logging-in' 
    ? getTranslation(language, 'loggingIn')
    : isAuthenticated 
    ? getTranslation(language, 'logout')
    : getTranslation(language, 'login');

  return (
    <header className="sticky top-0 z-50 w-full border-b-2 border-icp-blue bg-white shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onMenuClick}
              className="flex items-center justify-center w-12 h-12 rounded-lg hover:bg-accent transition-colors border-2 border-icp-blue hover:border-icp-blue/80"
              aria-label="Toggle menu"
            >
              <img 
                src="/assets/menilogo.webp" 
                alt="Tuzla Logo" 
                className="w-10 h-10 object-contain"
              />
            </button>
            <h1 className="text-2xl md:text-3xl font-bold text-icp-blue">
              Tuzla Virtual Tour Guide
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Button
              onClick={handleAuth}
              disabled={disabled}
              variant={isAuthenticated ? 'outline' : 'default'}
              className={`border-2 border-icp-blue ${
                isAuthenticated
                  ? 'bg-white text-icp-blue hover:bg-icp-blue hover:text-white'
                  : 'bg-white text-icp-blue hover:bg-icp-blue hover:text-white'
              }`}
            >
              {buttonText}
            </Button>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mt-4 border-destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </div>
    </header>
  );
}

