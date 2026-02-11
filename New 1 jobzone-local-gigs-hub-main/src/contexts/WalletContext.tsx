
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Transaction, User } from '../types';
import { useAuth } from './AuthContext';
import { toast } from "sonner";

interface WalletContextType {
  balance: number;
  transactions: Transaction[];
  addMoney: (amount: number) => void;
  withdrawMoney: (amount: number) => void;
  payForTask: (taskId: string, toUid: string, amount: number) => void;
  userTransactions: Transaction[];
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, updateUser } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [userTransactions, setUserTransactions] = useState<Transaction[]>([]);

  // Initialize balance from user data
  useEffect(() => {
    if (currentUser) {
      setBalance(currentUser.walletBalance);
      
      // Filter transactions for current user
      if (transactions.length > 0) {
        const userTxs = transactions.filter(
          tx => tx.fromUid === currentUser.uid || tx.toUid === currentUser.uid
        );
        setUserTransactions(userTxs);
      }
    }
  }, [currentUser, transactions]);

  const addMoney = (amount: number) => {
    if (!currentUser) {
      toast.error("You need to be logged in to add money");
      return;
    }
    
    // Create a deposit transaction
    const newTransaction: Transaction = {
      txId: `tx-${Date.now()}`,
      fromUid: 'payment-gateway',
      toUid: currentUser.uid,
      amount,
      taskId: 'wallet-deposit',
      type: 'deposit',
      timestamp: new Date().toISOString()
    };
    
    // Update transactions
    setTransactions([...transactions, newTransaction]);
    
    // Update balance
    const newBalance = balance + amount;
    setBalance(newBalance);
    
    // Update user in context
    updateUser({ walletBalance: newBalance });
    
    toast.success(`₹${amount} added to your wallet`);
  };

  const withdrawMoney = (amount: number) => {
    if (!currentUser) {
      toast.error("You need to be logged in to withdraw money");
      return;
    }
    
    if (balance < amount) {
      toast.error("Insufficient balance");
      return;
    }
    
    // Create a withdrawal transaction
    const newTransaction: Transaction = {
      txId: `tx-${Date.now()}`,
      fromUid: currentUser.uid,
      toUid: 'bank-account',
      amount,
      taskId: 'wallet-withdrawal',
      type: 'withdraw',
      timestamp: new Date().toISOString()
    };
    
    // Update transactions
    setTransactions([...transactions, newTransaction]);
    
    // Update balance
    const newBalance = balance - amount;
    setBalance(newBalance);
    
    // Update user in context
    updateUser({ walletBalance: newBalance });
    
    toast.success(`₹${amount} withdrawn from your wallet`);
  };

  const payForTask = (taskId: string, toUid: string, amount: number) => {
    if (!currentUser) {
      toast.error("You need to be logged in to make payments");
      return;
    }
    
    if (balance < amount) {
      toast.error("Insufficient balance");
      return;
    }
    
    // Create a payment transaction
    const newTransaction: Transaction = {
      txId: `tx-${Date.now()}`,
      fromUid: currentUser.uid,
      toUid,
      amount,
      taskId,
      type: 'payment',
      timestamp: new Date().toISOString()
    };
    
    // Update transactions
    setTransactions([...transactions, newTransaction]);
    
    // Update balance
    const newBalance = balance - amount;
    setBalance(newBalance);
    
    // Update user in context
    updateUser({ walletBalance: newBalance });
    
    toast.success(`₹${amount} paid for task`);
  };

  const value = {
    balance,
    transactions,
    addMoney,
    withdrawMoney,
    payForTask,
    userTransactions
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};
