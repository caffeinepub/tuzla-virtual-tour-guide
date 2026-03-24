import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Language, UserProfile, ChatMessage, WelcomeHeadline } from '../backend';

// Hook to get caller's user profile
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

// Hook to save caller's user profile
export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['userLanguage'] });
    },
  });
}

// Hook to get user's language preference
export function useGetUserLanguage() {
  const { actor, isFetching } = useActor();

  return useQuery<string | null>({
    queryKey: ['userLanguage'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerLanguage();
    },
    enabled: !!actor && !isFetching,
  });
}

// Hook to get wallet session
export function useGetWalletSession() {
  const { actor, isFetching } = useActor();

  return useQuery<string | null>({
    queryKey: ['walletSession'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getWalletSession();
    },
    enabled: !!actor && !isFetching,
  });
}

// Hook to update balance cache
export function useUpdateBalanceCache() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ walletAddress, balance }: { walletAddress: string; balance: number }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.updateBalanceCache(walletAddress, balance);
    },
  });
}

// Hook to get balance from cache
export function useGetBalanceCache(walletAddress: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<number | null>({
    queryKey: ['balanceCache', walletAddress],
    queryFn: async () => {
      if (!actor || !walletAddress) return null;
      return actor.getBalanceCache(walletAddress);
    },
    enabled: !!actor && !isFetching && !!walletAddress,
  });
}

// Hook to update user balance
export function useUpdateUserBalance() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (balance: number) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.updateUserBalance(balance);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Hook to set user wallet address
export function useSetUserWalletAddress() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (address: string) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.setUserWalletAddress(address);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['walletSession'] });
    },
  });
}

// AI Guide Chat Hooks

// Hook to send a message to AI Guide with updated Gemini API key integration
export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (message: string) => {
      if (!actor) throw new Error('Actor not initialized');
      
      // Add user message to backend
      const userMessage: ChatMessage = {
        sender: 'user',
        content: message,
        timestamp: BigInt(Date.now()),
      };
      await actor.addMessage(userMessage);

      // Send message to Gemini API via backend (using new API key AIzaSyAplOVTZ-uCyuuOiXjlGwzs1WqtkEndRfU)
      const response = await actor.sendMessage(message);
      
      // Enhanced response parsing with comprehensive error handling for new API key
      let aiContent = 'Sorry, I could not process your request.';
      
      try {
        // First, try to parse as JSON
        const parsed = JSON.parse(response);
        
        // Check for API error responses
        if (parsed.error) {
          console.error('Gemini API error response:', parsed.error);
          const errorCode = parsed.error.code || 'unknown';
          const errorMessage = parsed.error.message || 'Unknown error';
          const errorStatus = parsed.error.status || '';
          
          // Throw specific error for better handling
          if (errorCode === 401 || errorCode === 403 || errorStatus === 'PERMISSION_DENIED' || errorStatus === 'UNAUTHENTICATED') {
            throw new Error(`API Error: Authorization failed with new API key - ${errorMessage}`);
          } else if (errorCode === 429 || errorStatus === 'RESOURCE_EXHAUSTED') {
            throw new Error(`API Error: Rate limit exceeded - ${errorMessage}`);
          } else if (errorCode === 400 || errorStatus === 'INVALID_ARGUMENT') {
            throw new Error(`API Error: Invalid request format - ${errorMessage}`);
          } else if (errorStatus === 'QUOTA_EXCEEDED') {
            throw new Error(`API Error: Quota exceeded - ${errorMessage}`);
          } else {
            throw new Error(`API Error: ${errorMessage} (Status: ${errorStatus})`);
          }
        }
        
        // Handle successful Gemini API response format
        if (parsed.candidates && Array.isArray(parsed.candidates) && parsed.candidates.length > 0) {
          const candidate = parsed.candidates[0];
          
          // Navigate through the response structure
          if (candidate.content && candidate.content.parts && Array.isArray(candidate.content.parts)) {
            const parts = candidate.content.parts;
            if (parts.length > 0 && parts[0].text) {
              aiContent = parts[0].text.trim();
            }
          }
        } else if (parsed.text) {
          // Alternative response format
          aiContent = parsed.text.trim();
        }
        
        // If we still have the default error message, something went wrong
        if (aiContent === 'Sorry, I could not process your request.') {
          console.warn('Unexpected Gemini API response structure:', parsed);
          throw new Error('API Error: Unexpected response format from Gemini API');
        }
        
      } catch (parseError) {
        console.error('Failed to parse Gemini response:', parseError);
        
        // If it's already an Error object with API Error prefix, rethrow it
        if (parseError instanceof Error && parseError.message.startsWith('API Error:')) {
          throw parseError;
        }
        
        // Check if response is a plain string (non-JSON response)
        if (typeof response === 'string' && response.length > 0) {
          // If it doesn't look like JSON, treat it as plain text response
          if (!response.trim().startsWith('{') && !response.trim().startsWith('[')) {
            aiContent = response.trim();
          } else {
            // It looks like JSON but failed to parse
            throw new Error('API Error: Invalid JSON response from Gemini API. Please verify API key configuration.');
          }
        } else {
          // Empty or invalid response
          throw new Error('API Error: Empty or invalid response from Gemini API. Please check API key and network connection.');
        }
      }

      // Add AI response to backend
      const aiMessage: ChatMessage = {
        sender: 'assistant',
        content: aiContent,
        timestamp: BigInt(Date.now()),
      };
      await actor.addMessage(aiMessage);

      return aiContent;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatMessages'] });
    },
    onError: (error) => {
      console.error('Send message mutation error:', error);
    },
  });
}

// Hook to get chat messages
export function useGetMessages() {
  const { actor, isFetching } = useActor();

  return useQuery<ChatMessage[]>({
    queryKey: ['chatMessages'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMessages();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: false,
  });
}

// Hook to clear chat messages
export function useClearMessages() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.clearMessages();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatMessages'] });
    },
  });
}

// Hook to get history content based on language
export function useGetHistoryContent(language: Language) {
  const { actor, isFetching } = useActor();

  const languageKey = 
    language === Language.english ? 'en' :
    language === Language.bosnian ? 'ba' :
    'tr';

  return useQuery<string | null>({
    queryKey: ['historyContent', languageKey],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getHistoryContent(languageKey);
    },
    enabled: !!actor && !isFetching,
    staleTime: 1000 * 60 * 10, // Cache for 10 minutes
  });
}

// Hook to get welcome headline
export function useGetWelcomeHeadline() {
  const { actor, isFetching } = useActor();

  return useQuery<WelcomeHeadline>({
    queryKey: ['welcomeHeadline'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getWelcomeHeadline();
    },
    enabled: !!actor && !isFetching,
    staleTime: 1000 * 60 * 30, // Cache for 30 minutes
  });
}
