import { Home, BookOpen, Map, Wallet, Camera, Image, Hotel, Building2, Bot, Trophy } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../lib/translations';

export type TabId = 'home' | 'history' | 'maps' | 'wallet' | 'camera' | 'gallery' | 'hotels' | 'accommodation' | 'quest-game' | 'ai-guide';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onTabClick: (tab: string) => void;
}

export function Sidebar({ isOpen, onClose, activeTab, onTabClick }: SidebarProps) {
  const { language } = useLanguage();

  const tabs = [
    { id: 'home' as TabId, icon: Home, label: getTranslation(language, 'back') },
    { id: 'history' as TabId, icon: BookOpen, label: getTranslation(language, 'history') },
    { id: 'maps' as TabId, icon: Map, label: getTranslation(language, 'maps') },
    { id: 'wallet' as TabId, icon: Wallet, label: getTranslation(language, 'wallet') },
    { id: 'camera' as TabId, icon: Camera, label: getTranslation(language, 'camera') },
    { id: 'gallery' as TabId, icon: Image, label: getTranslation(language, 'cityGuide') },
    { id: 'hotels' as TabId, icon: Hotel, label: getTranslation(language, 'hotels') },
    { id: 'accommodation' as TabId, icon: Building2, label: getTranslation(language, 'accommodation') },
    { id: 'quest-game' as TabId, icon: Trophy, label: getTranslation(language, 'questGame') },
  ];

  const aiGuideTab = { id: 'ai-guide' as TabId, icon: Bot, label: getTranslation(language, 'aiGuide') };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-white border-r-2 border-icp-blue shadow-lg z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full p-4">
          {/* Navigation Tabs */}
          <nav className="flex-1 space-y-2 overflow-y-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    onTabClick(tab.id);
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 border-2 ${
                    isActive
                      ? 'bg-icp-blue text-white border-icp-blue shadow-md'
                      : 'text-icp-blue border-icp-blue hover:bg-icp-blue/10'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* AI Guide Button at Bottom */}
          <div className="pt-4 border-t-2 border-icp-blue">
            <button
              onClick={() => {
                onTabClick(aiGuideTab.id);
                onClose();
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 border-2 ${
                activeTab === aiGuideTab.id
                  ? 'bg-icp-blue text-white border-icp-blue shadow-md'
                  : 'text-icp-blue border-icp-blue hover:bg-icp-blue/10'
              }`}
            >
              <aiGuideTab.icon className="h-5 w-5" />
              <span className="font-medium">{aiGuideTab.label}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
