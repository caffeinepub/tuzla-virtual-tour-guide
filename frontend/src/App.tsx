import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Header } from './components/Header';
import { Sidebar, TabId } from './components/Sidebar';
import { TabContent } from './components/TabContent';
import { ImageGallery } from './components/ImageGallery';
import { CameraView } from './components/CameraView';
import { OisyWalletProvider } from './contexts/OisyWalletContext';
import { LanguageProvider } from './contexts/LanguageContext';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('home');

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <OisyWalletProvider>
          <div className="min-h-screen bg-white">
            <Header 
              onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
              isSidebarOpen={isSidebarOpen}
            />
            
            <Sidebar
              isOpen={isSidebarOpen}
              onClose={() => setIsSidebarOpen(false)}
              activeTab={activeTab}
              onTabClick={handleTabClick}
            />

            <main className="bg-white">
              {activeTab === 'home' ? (
                <ImageGallery />
              ) : activeTab === 'camera' ? (
                <CameraView />
              ) : (
                <TabContent activeTab={activeTab} />
              )}
            </main>
          </div>
        </OisyWalletProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
