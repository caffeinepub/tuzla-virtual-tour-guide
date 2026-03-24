import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { 
  useGetWalletSession, 
  useSetUserWalletAddress,
  useUpdateUserBalance
} from '../hooks/useQueries';

export interface Transaction {
  id: string;
  type: 'send' | 'receive';
  amount: string;
  timestamp: number;
  status: 'completed' | 'pending' | 'failed';
  from?: string;
  to?: string;
}

interface OisyWalletContextType {
  isConnected: boolean;
  walletAddress: string | null;
  icpBalance: string | null;
  transactions: Transaction[];
  isConnecting: boolean;
  isLoadingBalance: boolean;
  error: string | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => Promise<void>;
  refreshBalance: () => Promise<void>;
}

const OisyWalletContext = createContext<OisyWalletContextType | undefined>(undefined);

export function OisyWalletProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [icpBalance, setIcpBalance] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isLoadingBalance, setIsLoadingBalance] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { identity, loginStatus } = useInternetIdentity();
  const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();

  const setUserWalletAddressMutation = useSetUserWalletAddress();
  const updateUserBalanceMutation = useUpdateUserBalance();
  const { data: savedWalletSession, isLoading: isLoadingSession } = useGetWalletSession();

  // Load wallet state from backend on mount if authenticated
  useEffect(() => {
    if (isAuthenticated && savedWalletSession && !isLoadingSession) {
      setIsConnected(true);
      setWalletAddress(savedWalletSession);
      
      // Try to restore balance from localStorage
      const savedBalance = localStorage.getItem('oisy_icp_balance');
      if (savedBalance) {
        setIcpBalance(savedBalance);
      }
      
      // Try to restore transactions from localStorage
      const savedTransactions = localStorage.getItem('oisy_transactions');
      if (savedTransactions) {
        try {
          setTransactions(JSON.parse(savedTransactions));
        } catch (e) {
          console.error('Failed to parse saved transactions:', e);
        }
      }
    }
  }, [isAuthenticated, savedWalletSession, isLoadingSession]);

  const connectWallet = async () => {
    if (!isAuthenticated) {
      setError('Please login with Internet Identity first');
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      if (identity) {
        const address = identity.getPrincipal().toText();
        setWalletAddress(address);
        
        // Initialize with zero balance
        // In a production environment with the OISY SDK installed:
        // 1. Use OisyWalletSigner.create() to establish connection
        // 2. Query the ICP ledger canister for actual balance
        // 3. Fetch transaction history from the ledger
        const balance = '0.0000';
        setIcpBalance(balance);
        setIsConnected(true);

        // Save wallet address to backend (this also creates the wallet session)
        await setUserWalletAddressMutation.mutateAsync(address);
        
        // Save balance to backend
        await updateUserBalanceMutation.mutateAsync(0.0);
        
        // Persist to localStorage
        localStorage.setItem('oisy_icp_balance', balance);
        
        // Initialize empty transactions
        const initialTransactions: Transaction[] = [];
        setTransactions(initialTransactions);
        localStorage.setItem('oisy_transactions', JSON.stringify(initialTransactions));
      } else {
        throw new Error('Identity not available');
      }
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to connect wallet';
      setError(errorMessage);
      console.error('Wallet connection error:', err);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = async () => {
    try {
      setIsConnected(false);
      setWalletAddress(null);
      setIcpBalance(null);
      setTransactions([]);
      setError(null);
      
      // Clear wallet address from backend (this also clears the session)
      if (isAuthenticated) {
        await setUserWalletAddressMutation.mutateAsync('');
      }
      
      // Clear localStorage
      localStorage.removeItem('oisy_icp_balance');
      localStorage.removeItem('oisy_transactions');
    } catch (err) {
      console.error('Error disconnecting wallet:', err);
    }
  };

  const refreshBalance = async () => {
    if (!isConnected || !walletAddress) {
      return;
    }

    setIsLoadingBalance(true);
    setError(null);

    try {
      // In a production environment with the OISY SDK:
      // 1. Query the ICP ledger canister for current balance
      // 2. Update the balance in state and backend
      // 3. Refresh transaction history
      
      // For now, simulate a balance refresh
      // This would be replaced with actual ledger queries
      const currentBalance = icpBalance || '0.0000';
      
      // Save to backend
      const balanceFloat = parseFloat(currentBalance);
      await updateUserBalanceMutation.mutateAsync(balanceFloat);
      
      // Update localStorage
      localStorage.setItem('oisy_icp_balance', currentBalance);
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to refresh balance';
      setError(errorMessage);
      console.error('Balance refresh error:', err);
    } finally {
      setIsLoadingBalance(false);
    }
  };

  // Clear wallet state when user logs out
  useEffect(() => {
    if (!isAuthenticated) {
      setIsConnected(false);
      setWalletAddress(null);
      setIcpBalance(null);
      setTransactions([]);
      setError(null);
    }
  }, [isAuthenticated]);

  return (
    <OisyWalletContext.Provider
      value={{
        isConnected,
        walletAddress,
        icpBalance,
        transactions,
        isConnecting,
        isLoadingBalance,
        error,
        connectWallet,
        disconnectWallet,
        refreshBalance,
      }}
    >
      {children}
    </OisyWalletContext.Provider>
  );
}

export function useOisyWallet() {
  const context = useContext(OisyWalletContext);
  if (context === undefined) {
    throw new Error('useOisyWallet must be used within an OisyWalletProvider');
  }
  return context;
}
