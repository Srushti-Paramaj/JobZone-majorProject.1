
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';
import { PaymentMethodSelector } from '../components/wallet/PaymentMethodSelector';
import { 
  Wallet as WalletIcon, PlusCircle, ArrowDownToLine, BarChart4, 
  ArrowRightLeft, Check, X, IndianRupee
} from 'lucide-react';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';

const Wallet = () => {
  const { currentUser } = useAuth();
  const { balance, userTransactions, addMoney, withdrawMoney } = useWallet();
  const navigate = useNavigate();
  
  const [showAddMoney, setShowAddMoney] = useState(false);
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  if (!currentUser) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-12 text-center">
          <WalletIcon className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <h2 className="text-xl font-bold text-gray-700">Please log in to access your wallet</h2>
          <a
            href="/login"
            className="mt-4 inline-block bg-jobzone-primary text-white px-6 py-2 rounded-lg"
          >
            Log In
          </a>
        </div>
      </MainLayout>
    );
  }
  
  const handleAddMoneyClick = () => {
    setError(null);
    const addAmount = Number(amount);
    
    if (isNaN(addAmount) || addAmount <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    
    // Show payment methods instead of directly adding money
    setShowPaymentMethods(true);
  };
  
  const handlePaymentComplete = (addAmount: number) => {
    addMoney(addAmount);
    setAmount('');
    setShowAddMoney(false);
    setShowPaymentMethods(false);
  };
  
  const handleWithdraw = () => {
    setError(null);
    const withdrawAmount = Number(amount);
    
    if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    
    if (withdrawAmount > balance) {
      setError('Insufficient balance');
      return;
    }
    
    withdrawMoney(withdrawAmount);
    setAmount('');
    setShowWithdraw(false);
  };
  
  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit':
        return <PlusCircle className="h-5 w-5 text-green-500" />;
      case 'withdraw':
        return <ArrowDownToLine className="h-5 w-5 text-red-500" />;
      case 'payment':
        return <ArrowRightLeft className="h-5 w-5 text-blue-500" />;
      default:
        return <BarChart4 className="h-5 w-5 text-gray-500" />;
    }
  };
  
  const getTransactionDescription = (tx: any) => {
    switch (tx.type) {
      case 'deposit':
        return 'Added money to wallet';
      case 'withdraw':
        return 'Withdrawal to bank account';
      case 'payment':
        return tx.fromUid === currentUser.uid
          ? 'Payment for task completion'
          : 'Received payment for task';
      default:
        return 'Transaction';
    }
  };
  
  const getTransactionAmount = (tx: any) => {
    const isIncoming = tx.toUid === currentUser.uid;
    return (
      <span className={isIncoming ? 'text-green-600' : 'text-red-600'}>
        {isIncoming ? '+' : '-'} ₹{tx.amount}
      </span>
    );
  };

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-6">My Wallet</h1>
        
        {/* Balance Card */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-medium text-gray-700">Available Balance</h2>
            <WalletIcon className="h-6 w-6 text-jobzone-primary" />
          </div>
          
          <div className="text-3xl font-bold text-gray-900 mb-6">₹{balance.toFixed(2)}</div>
          
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => {
                setShowAddMoney(true);
                setShowWithdraw(false);
                setShowPaymentMethods(false);
                setAmount('');
              }}
              className="flex items-center justify-center bg-jobzone-primary text-white py-3 px-4 rounded-lg"
            >
              <PlusCircle className="h-5 w-5 mr-2" />
              Add Money
            </button>
            
            <button
              onClick={() => {
                setShowWithdraw(true);
                setShowAddMoney(false);
                setShowPaymentMethods(false);
                setAmount('');
              }}
              className="flex items-center justify-center bg-gray-100 text-gray-800 py-3 px-4 rounded-lg"
            >
              <ArrowDownToLine className="h-5 w-5 mr-2" />
              Withdraw
            </button>
          </div>
        </div>
        
        {/* Add Money Form */}
        {showAddMoney && !showPaymentMethods && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Add Money</h3>
              <button onClick={() => setShowAddMoney(false)}>
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            
            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            <div className="mb-4">
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
                Amount
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <IndianRupee className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                  type="number"
                  id="amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-10 block w-full"
                  placeholder="Enter amount"
                />
              </div>
            </div>
            
            {/* Quick amounts */}
            <div className="grid grid-cols-3 gap-2 mb-6">
              {[100, 500, 1000].map((quickAmount) => (
                <button
                  key={quickAmount}
                  type="button"
                  onClick={() => setAmount(quickAmount.toString())}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 px-3 rounded-md text-sm"
                >
                  ₹{quickAmount}
                </button>
              ))}
            </div>
            
            <button
              onClick={handleAddMoneyClick}
              className="w-full bg-jobzone-primary text-white py-3 rounded-lg font-medium"
            >
              Continue
            </button>
          </div>
        )}
        
        {/* Payment Methods Selection */}
        {showPaymentMethods && (
          <PaymentMethodSelector
            amount={amount}
            onAddMoney={handlePaymentComplete}
            onCancel={() => setShowPaymentMethods(false)}
          />
        )}
        
        {/* Withdraw Form */}
        {showWithdraw && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Withdraw Money</h3>
              <button onClick={() => setShowWithdraw(false)}>
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            
            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            <div className="mb-4">
              <label htmlFor="withdrawAmount" className="block text-sm font-medium text-gray-700 mb-1">
                Amount
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <IndianRupee className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                  type="number"
                  id="withdrawAmount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-10 block w-full"
                  placeholder="Enter amount"
                  max={balance}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Available balance: ₹{balance}
              </p>
            </div>
            
            <button
              onClick={handleWithdraw}
              className="w-full bg-jobzone-primary text-white py-3 rounded-lg font-medium"
            >
              Withdraw
            </button>
            <p className="text-xs text-gray-500 mt-2 text-center">
              In a real app, this would require KYC verification
            </p>
          </div>
        )}
        
        {/* Transaction History */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-medium mb-4">Transaction History</h3>
          
          {userTransactions.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {userTransactions.map((tx) => (
                <div key={tx.txId} className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-3 bg-gray-100 rounded-full p-2">
                        {getTransactionIcon(tx.type)}
                      </div>
                      <div>
                        <div className="font-medium">{getTransactionDescription(tx)}</div>
                        <div className="text-xs text-gray-500">
                          {format(new Date(tx.timestamp), 'dd MMM yyyy, HH:mm')}
                        </div>
                      </div>
                    </div>
                    <div className="font-medium">
                      {getTransactionAmount(tx)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              No transactions yet
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Wallet;
