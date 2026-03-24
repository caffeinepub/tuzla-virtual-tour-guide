export type LanguageType = 'english' | 'bosnian' | 'turkish';

export const translations: Record<LanguageType, Record<string, string>> = {
  english: {
    // Navigation
    back: 'Back',
    history: 'History',
    maps: 'Maps',
    wallet: 'Wallet',
    camera: 'Camera',
    cityGuide: 'City Guide',
    hotels: 'Hotels',
    accommodation: 'Accommodation',
    questGame: 'Quest Game',
    aiGuide: 'AI Guide',
    
    // Authentication
    login: 'Login',
    logout: 'Logout',
    loggingIn: 'Logging in...',
    
    // Wallet
    connectWallet: 'Connect OISY Wallet',
    disconnect: 'Disconnect',
    walletAddress: 'Wallet Address',
    icpBalance: 'ICP Balance',
    transactionHistory: 'Transaction History',
    noTransactions: 'No transactions yet',
    
    // AI Guide
    aiGreeting: "Hello! I'm your AI Guide — here to help you explore Tuzla!",
    typeMessage: 'Type your message...',
    send: 'Send',
    
    // Common
    loading: 'Loading...',
    error: 'Error',
    retry: 'Retry',
  },
  bosnian: {
    // Navigation
    back: 'Nazad',
    history: 'Historija',
    maps: 'Mape',
    wallet: 'Novčanik',
    camera: 'Kamera',
    cityGuide: 'Gradski Vodič',
    hotels: 'Hoteli',
    accommodation: 'Smještaj',
    questGame: 'Potraga',
    aiGuide: 'AI Vodič',
    
    // Authentication
    login: 'Prijava',
    logout: 'Odjava',
    loggingIn: 'Prijavljivanje...',
    
    // Wallet
    connectWallet: 'Poveži OISY Novčanik',
    disconnect: 'Odspoji',
    walletAddress: 'Adresa Novčanika',
    icpBalance: 'ICP Stanje',
    transactionHistory: 'Historija Transakcija',
    noTransactions: 'Još nema transakcija',
    
    // AI Guide
    aiGreeting: "Zdravo! Ja sam vaš AI Vodič — ovdje sam da vam pomognem istražiti Tuzlu!",
    typeMessage: 'Unesite poruku...',
    send: 'Pošalji',
    
    // Common
    loading: 'Učitavanje...',
    error: 'Greška',
    retry: 'Pokušaj ponovo',
  },
  turkish: {
    // Navigation
    back: 'Geri',
    history: 'Tarih',
    maps: 'Haritalar',
    wallet: 'Cüzdan',
    camera: 'Kamera',
    cityGuide: 'Şehir Rehberi',
    hotels: 'Oteller',
    accommodation: 'Konaklama',
    questGame: 'Görev Oyunu',
    aiGuide: 'AI Rehber',
    
    // Authentication
    login: 'Giriş',
    logout: 'Çıkış',
    loggingIn: 'Giriş yapılıyor...',
    
    // Wallet
    connectWallet: 'OISY Cüzdanı Bağla',
    disconnect: 'Bağlantıyı Kes',
    walletAddress: 'Cüzdan Adresi',
    icpBalance: 'ICP Bakiyesi',
    transactionHistory: 'İşlem Geçmişi',
    noTransactions: 'Henüz işlem yok',
    
    // AI Guide
    aiGreeting: "Merhaba! Ben sizin AI Rehberinizim — Tuzla'yı keşfetmenize yardımcı olmak için buradayım!",
    typeMessage: 'Mesajınızı yazın...',
    send: 'Gönder',
    
    // Common
    loading: 'Yükleniyor...',
    error: 'Hata',
    retry: 'Tekrar Dene',
  },
};

export function getTranslation(language: LanguageType, key: string): string {
  return translations[language][key] || key;
}
