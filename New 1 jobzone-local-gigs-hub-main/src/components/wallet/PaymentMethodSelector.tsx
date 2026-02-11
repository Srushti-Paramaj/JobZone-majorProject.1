
import React, { useState } from 'react';
import { Check, CreditCard, Smartphone, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface PaymentMethodSelectorProps {
  amount: string;
  onAddMoney: (amount: number) => void;
  onCancel: () => void;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  amount,
  onAddMoney,
  onCancel
}) => {
  const [selectedMethod, setSelectedMethod] = useState<string>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    // Validate payment details based on selected method
    if (selectedMethod === 'card') {
      if (!cardNumber || !expiryDate || !cvv) {
        toast.error("Please fill all card details");
        return;
      }
      // Basic validation for card (simplified for demo)
      if (cardNumber.length < 16 || expiryDate.length < 5 || cvv.length < 3) {
        toast.error("Please enter valid card details");
        return;
      }
    } else if (selectedMethod === 'upi' && !upiId) {
      toast.error("Please enter your UPI ID");
      return;
    }
    
    // Process payment (in a real app, this would integrate with a payment gateway)
    setIsProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      onAddMoney(Number(amount));
      toast.success(`Payment of ₹${amount} successful!`);
    }, 1500);
  };
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Payment Method</h3>
        <span className="font-semibold text-jobzone-primary">₹{amount}</span>
      </div>
      
      <div className="grid grid-cols-3 gap-2 mb-6">
        <button
          type="button"
          onClick={() => setSelectedMethod('card')}
          className={`flex flex-col items-center justify-center p-3 rounded-lg border ${
            selectedMethod === 'card'
              ? 'border-jobzone-primary bg-orange-50'
              : 'border-gray-200 bg-white'
          }`}
        >
          <CreditCard className={`h-6 w-6 mb-2 ${selectedMethod === 'card' ? 'text-jobzone-primary' : 'text-gray-500'}`} />
          <span className="text-sm">Card</span>
          {selectedMethod === 'card' && (
            <Check className="absolute top-2 right-2 h-4 w-4 text-jobzone-primary" />
          )}
        </button>
        
        <button
          type="button"
          onClick={() => setSelectedMethod('upi')}
          className={`flex flex-col items-center justify-center p-3 rounded-lg border ${
            selectedMethod === 'upi'
              ? 'border-jobzone-primary bg-orange-50'
              : 'border-gray-200 bg-white'
          }`}
        >
          <Smartphone className={`h-6 w-6 mb-2 ${selectedMethod === 'upi' ? 'text-jobzone-primary' : 'text-gray-500'}`} />
          <span className="text-sm">UPI</span>
          {selectedMethod === 'upi' && (
            <Check className="absolute top-2 right-2 h-4 w-4 text-jobzone-primary" />
          )}
        </button>
        
        <button
          type="button"
          onClick={() => setSelectedMethod('netbanking')}
          className={`flex flex-col items-center justify-center p-3 rounded-lg border ${
            selectedMethod === 'netbanking'
              ? 'border-jobzone-primary bg-orange-50'
              : 'border-gray-200 bg-white'
          }`}
        >
          <Wallet className={`h-6 w-6 mb-2 ${selectedMethod === 'netbanking' ? 'text-jobzone-primary' : 'text-gray-500'}`} />
          <span className="text-sm">Netbanking</span>
          {selectedMethod === 'netbanking' && (
            <Check className="absolute top-2 right-2 h-4 w-4 text-jobzone-primary" />
          )}
        </button>
      </div>
      
      <form onSubmit={handleSubmit}>
        {selectedMethod === 'card' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 mb-1">
                Card Number
              </label>
              <Input
                id="cardNumber"
                type="text"
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                className="w-full"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="expiry" className="block text-sm font-medium text-gray-700 mb-1">
                  Expiry Date
                </label>
                <Input
                  id="expiry"
                  type="text"
                  placeholder="MM/YY"
                  value={expiryDate}
                  onChange={(e) => {
                    let value = e.target.value.replace(/\D/g, '');
                    if (value.length > 2) {
                      value = value.slice(0, 2) + '/' + value.slice(2, 4);
                    }
                    setExpiryDate(value);
                  }}
                  maxLength={5}
                  className="w-full"
                />
              </div>
              
              <div>
                <label htmlFor="cvv" className="block text-sm font-medium text-gray-700 mb-1">
                  CVV
                </label>
                <Input
                  id="cvv"
                  type="password"
                  placeholder="123"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                  maxLength={3}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        )}
        
        {selectedMethod === 'upi' && (
          <div>
            <label htmlFor="upiId" className="block text-sm font-medium text-gray-700 mb-1">
              UPI ID
            </label>
            <Input
              id="upiId"
              type="text"
              placeholder="username@upi"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full"
            />
          </div>
        )}
        
        {selectedMethod === 'netbanking' && (
          <div className="text-center py-4 text-gray-500">
            You will be redirected to your bank's website to complete the payment.
          </div>
        )}
        
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isProcessing}
          >
            Cancel
          </Button>
          
          <Button
            type="submit"
            disabled={isProcessing}
            className="bg-jobzone-primary text-white hover:bg-orange-600"
          >
            {isProcessing ? "Processing..." : "Pay"}
          </Button>
        </div>
      </form>
    </div>
  );
};
