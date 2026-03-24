import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Alert, AlertDescription } from './ui/alert';
import { Bot, Send, AlertCircle, Sparkles } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useSendMessage, useGetMessages } from '../hooks/useQueries';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../lib/translations';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export function AIGuideChat() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [showRobot, setShowRobot] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { identity } = useInternetIdentity();
  const { language } = useLanguage();
  const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();

  const sendMessageMutation = useSendMessage();
  const { data: savedMessages } = useGetMessages();

  // Show robot animation on mount
  useEffect(() => {
    const timer = setTimeout(() => setShowRobot(true), 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (savedMessages && savedMessages.length > 0) {
      const formattedMessages: Message[] = savedMessages.map((msg) => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.content,
        timestamp: Number(msg.timestamp),
      }));
      setMessages(formattedMessages);
    } else if (messages.length === 0) {
      const greeting: Message = {
        role: 'assistant',
        content: getTranslation(language, 'aiGreeting'),
        timestamp: Date.now(),
      };
      setMessages([greeting]);
    }
  }, [savedMessages, language]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  const handleSend = async () => {
    if (!input.trim() || !isAuthenticated) return;

    const userMessage: Message = {
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsThinking(true);
    setError(null);

    try {
      const response = await sendMessageMutation.mutateAsync(userMessage.content);

      const assistantMessage: Message = {
        role: 'assistant',
        content: response,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error: any) {
      console.error('Failed to send message:', error);
      
      let errorMsg = language === 'english' 
        ? 'Failed to send message. Please try again.' 
        : language === 'bosnian'
        ? 'Slanje poruke nije uspjelo. Molimo pokušajte ponovo.'
        : 'Mesaj gönderilemedi. Lütfen tekrar deneyin.';
      
      // Enhanced error detection for API issues with new API key
      if (error.message) {
        const errorLower = error.message.toLowerCase();
        
        if (errorLower.includes('api error') || errorLower.includes('authorization') || errorLower.includes('401') || errorLower.includes('403')) {
          errorMsg = language === 'english'
            ? 'AI service authorization error. The API key may be invalid or expired.'
            : language === 'bosnian'
            ? 'Greška autorizacije AI usluge. API ključ može biti nevažeći ili istekao.'
            : 'AI hizmeti yetkilendirme hatası. API anahtarı geçersiz veya süresi dolmuş olabilir.';
        } else if (errorLower.includes('network') || errorLower.includes('timeout') || errorLower.includes('fetch')) {
          errorMsg = language === 'english'
            ? 'Network error. Please check your connection and try again.'
            : language === 'bosnian'
            ? 'Mrežna greška. Molimo provjerite vašu vezu i pokušajte ponovo.'
            : 'Ağ hatası. Lütfen bağlantınızı kontrol edin ve tekrar deneyin.';
        } else if (errorLower.includes('rate limit') || errorLower.includes('429')) {
          errorMsg = language === 'english'
            ? 'Rate limit exceeded. Please wait a moment and try again.'
            : language === 'bosnian'
            ? 'Prekoračeno ograničenje zahtjeva. Molimo pričekajte trenutak i pokušajte ponovo.'
            : 'Hız sınırı aşıldı. Lütfen bir süre bekleyin ve tekrar deneyin.';
        } else if (errorLower.includes('quota')) {
          errorMsg = language === 'english'
            ? 'API quota exceeded. Please try again later.'
            : language === 'bosnian'
            ? 'API kvota prekoračena. Molimo pokušajte kasnije.'
            : 'API kotası aşıldı. Lütfen daha sonra tekrar deneyin.';
        } else if (errorLower.includes('invalid') || errorLower.includes('format')) {
          errorMsg = language === 'english'
            ? 'Invalid request format. Please try rephrasing your question.'
            : language === 'bosnian'
            ? 'Nevažeći format zahtjeva. Molimo pokušajte preformulirati vaše pitanje.'
            : 'Geçersiz istek formatı. Lütfen sorunuzu yeniden ifade etmeyi deneyin.';
        }
      }
      
      setError(errorMsg);
      
      const errorMessage: Message = {
        role: 'assistant',
        content: errorMsg,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl bg-white">
      <Card className="bg-white border-2 border-icp-blue">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`relative transition-all duration-500 ${showRobot ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}>
                <div className="relative">
                  {/* Robot head with gradient colors */}
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-icp-blue via-icp-purple to-icp-pink animate-pulse shadow-lg flex items-center justify-center">
                    <Bot className="h-7 w-7 text-white" />
                  </div>
                  {/* Sparkle effect */}
                  <Sparkles className="h-4 w-4 text-icp-orange absolute -top-1 -right-1 animate-bounce" />
                  {/* Glow effect */}
                  <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-icp-blue via-icp-purple to-icp-pink opacity-50 blur-md -z-10 animate-pulse" />
                </div>
              </div>
              <div>
                <CardTitle className="text-icp-blue">{getTranslation(language, 'aiGuide')}</CardTitle>
                <CardDescription className="text-xs text-foreground">
                  {language === 'english' && 'Powered by Google Gemini AI'}
                  {language === 'bosnian' && 'Pokreće Google Gemini AI'}
                  {language === 'turkish' && 'Google Gemini AI tarafından desteklenmektedir'}
                </CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isAuthenticated ? (
            <Alert className="border-icp-blue">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-foreground">
                {language === 'english' && 'Please login to access the AI Guide feature'}
                {language === 'bosnian' && 'Molimo prijavite se za pristup AI vodiču'}
                {language === 'turkish' && 'AI Rehber özelliğine erişmek için lütfen giriş yapın'}
              </AlertDescription>
            </Alert>
          ) : (
            <>
              {/* Chat Messages */}
              <ScrollArea className="h-[500px] pr-4 border-2 border-icp-blue rounded-lg" ref={scrollRef}>
                <div className="space-y-4 p-4">
                  {messages.map((message, index) => (
                    <div
                      key={index}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-3 border-2 ${
                          message.role === 'user'
                            ? 'bg-icp-blue text-white border-icp-blue'
                            : 'bg-muted text-foreground border-icp-blue'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {new Date(message.timestamp).toLocaleTimeString(
                            language === 'turkish' ? 'tr-TR' : language === 'bosnian' ? 'bs-BA' : 'en-US'
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                  {isThinking && (
                    <div className="flex justify-start">
                      <div className="max-w-[80%] rounded-lg p-3 bg-muted border-2 border-icp-blue">
                        <div className="flex items-center gap-2">
                          <div className="flex gap-1">
                            <div className="w-2 h-2 bg-icp-blue rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <div className="w-2 h-2 bg-icp-purple rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <div className="w-2 h-2 bg-icp-pink rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                          </div>
                          <span className="text-sm text-foreground">
                            {language === 'english' && 'Thinking...'}
                            {language === 'bosnian' && 'Razmišljam...'}
                            {language === 'turkish' && 'Düşünüyorum...'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Error Display */}
              {error && (
                <Alert variant="destructive" className="border-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Input Area */}
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={
                    language === 'english' 
                      ? 'Ask me anything about Tuzla...' 
                      : language === 'bosnian'
                      ? 'Pitajte me bilo šta o Tuzli...'
                      : 'Tuzla hakkında bana bir şey sorun...'
                  }
                  disabled={isThinking}
                  className="flex-1 border-2 border-icp-blue focus:ring-icp-blue"
                />
                <Button
                  onClick={handleSend}
                  disabled={!input.trim() || isThinking}
                  className="bg-icp-blue hover:bg-icp-blue/90 border-2 border-icp-blue text-white"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>

              {/* Disclaimer */}
              <p className="text-xs text-muted-foreground text-center">
                {language === 'english' && 'AI responses may not always be accurate. Please verify important information.'}
                {language === 'bosnian' && 'AI odgovori možda nisu uvijek tačni. Molimo provjerite važne informacije.'}
                {language === 'turkish' && 'AI yanıtları her zaman doğru olmayabilir. Lütfen önemli bilgileri doğrulayın.'}
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
