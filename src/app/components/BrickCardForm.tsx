'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Loader2, Shield, AlertCircle, CheckCircle } from 'lucide-react';

interface BrickCardFormProps {
  amount: number;
  currency?: string;
  productName: string;
  onSuccess?: (chargeData: any) => void;
  onError?: (error: string) => void;
}

declare global {
  interface Window {
    Brick: any;
  }
}

export default function BrickCardForm({
  amount,
  currency = 'USD',
  productName,
  onSuccess,
  onError
}: BrickCardFormProps) {
  const [loading, setLoading] = useState(false);
  const [brickLoaded, setBrickLoaded] = useState(false);
  const [brickAvailable, setBrickAvailable] = useState(false);
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [processingStep, setProcessingStep] = useState<'form' | 'tokenizing' | 'charging'>('form');
  const formRef = useRef<HTMLFormElement>(null);
  const brickInstanceRef = useRef<any>(null);

  // Load Brick configuration
  useEffect(() => {
    let script: HTMLScriptElement | null = null;

    const loadBrickConfig = async () => {
      try {
        const response = await fetch('/api/brick/config');
        const data = await response.json();
        
        if (data.brick_available) {
          setBrickAvailable(true);
          setPublicKey(data.public_key);
          
          // Load Brick.js script
          script = document.createElement('script');
          script.src = data.script_url;
          script.async = true;
          script.onload = () => {
            console.log('Brick script loaded');
            setBrickLoaded(true);
            // Wait a bit more for the script to be fully ready
            setTimeout(() => {
              initializeBrick(data.public_key);
            }, 200);
          };
          document.head.appendChild(script);
        }
      } catch (error) {
        console.error('Error loading Brick config:', error);
        onError?.('Failed to load payment system');
      }
    };

    loadBrickConfig();

    return () => {
      if (script && document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, []);

  const initializeBrick = (key: string) => {
    // Wait for DOM to be fully ready
    const initBrick = () => {
      if (!window.Brick || !formRef.current) {
        console.warn('Brick not ready, retrying...');
        setTimeout(initBrick, 100);
        return;
      }

      // Ensure required DOM elements exist
      const cardNumberEl = formRef.current.querySelector('[data-brick="card-number"]');
      const cardExpiryEl = formRef.current.querySelector('[data-brick="card-expiration"]');
      const cardCvvEl = formRef.current.querySelector('[data-brick="card-cvv"]');
      
      if (!cardNumberEl || !cardExpiryEl || !cardCvvEl) {
        console.warn('Card input elements not found, retrying...');
        setTimeout(initBrick, 100);
        return;
      }

      try {
        const brick = new window.Brick({
          public_key: key,
          form: formRef.current,
          onTokenized: handleTokenized,
          onError: handleBrickError
        }, 'custom');

        brickInstanceRef.current = brick;
        console.log('Brick initialized successfully');
      } catch (error) {
        console.error('Error initializing Brick:', error);
        onError?.('Failed to initialize payment form');
      }
    };

    // Start initialization with a small delay
    setTimeout(initBrick, 100);
  };

  const handleTokenized = async (response: { token: string; fingerprint: string }) => {
    setProcessingStep('charging');
    
    try {
      // Send charge request to backend
      const chargeResponse = await fetch('/api/brick/charge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: response.token,
          fingerprint: response.fingerprint,
          amount,
          currency,
          email,
          description: productName,
          uid: `user_${Date.now()}`
        }),
      });

      const chargeData = await chargeResponse.json();

      if (chargeData.success) {
        onSuccess?.(chargeData);
      } else {
        throw new Error(chargeData.error || 'Payment failed');
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      onError?.(error instanceof Error ? error.message : 'Payment processing failed');
    } finally {
      setLoading(false);
      setProcessingStep('form');
    }
  };

  const handleBrickError = (response: any) => {
    console.error('Brick tokenization error:', response);
    onError?.(response.errors?.join(', ') || 'Tokenization failed');
    setLoading(false);
    setProcessingStep('form');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      onError?.('Email is required');
      return;
    }

    setLoading(true);
    setProcessingStep('tokenizing');
    
    // Brick will handle tokenization automatically
  };

  const formatPrice = (price: number, curr: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: curr,
    }).format(price);
  };

  if (!brickAvailable) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="w-12 h-12 text-blue-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">
          Direct Card Payment Coming Soon
        </h3>
        <p className="text-gray-400 mb-6">
          We're setting up direct credit card processing. For now, please use our secure checkout option which supports all major cards and payment methods.
        </p>
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
          <div className="flex items-center space-x-2 text-blue-400">
            <Shield className="w-4 h-4" />
            <span className="text-sm font-medium">All payments are secured with bank-level encryption</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 mb-4">
          <CreditCard className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">
          Credit Card Payment
        </h3>
        <p className="text-gray-400">
          Secure direct card processing • PCI compliant
        </p>
      </div>

      {/* Product Info */}
      <div className="bg-white/5 rounded-2xl p-4">
        <div className="flex justify-between items-center">
          <span className="text-gray-300">{productName}</span>
          <span className="text-xl font-bold text-white">
            {formatPrice(amount, currency)}
          </span>
        </div>
      </div>

      {/* Payment Form */}
      <form 
        ref={formRef} 
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {/* Hidden fields for Brick */}
        <input name="amount" type="hidden" value={amount} />
        <input name="currency" type="hidden" value={currency} />
        <input name="description" type="hidden" value={productName} />

        {/* Email field */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
            Email Address *
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl glass border border-white/10 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
            placeholder="your@email.com"
            required
          />
        </div>

        {/* Credit Card Fields (managed by Brick.js) */}
        <div>
          <label htmlFor="card-number" className="block text-sm font-medium text-gray-300 mb-2">
            Card Number *
          </label>
          <input
            data-brick="card-number"
            type="text"
            id="card-number"
            className="w-full px-4 py-3 rounded-xl glass border border-white/10 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
            placeholder="1234 5678 9012 3456"
            disabled={!brickLoaded}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="card-expiration" className="block text-sm font-medium text-gray-300 mb-2">
              Expiry Date *
            </label>
            <input
              data-brick="card-expiration"
              type="text"
              id="card-expiration"
              className="w-full px-4 py-3 rounded-xl glass border border-white/10 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="MM/YY"
              disabled={!brickLoaded}
            />
          </div>
          <div>
            <label htmlFor="card-cvv" className="block text-sm font-medium text-gray-300 mb-2">
              CVV *
            </label>
            <input
              data-brick="card-cvv"
              type="text"
              id="card-cvv"
              className="w-full px-4 py-3 rounded-xl glass border border-white/10 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="123"
              disabled={!brickLoaded}
            />
          </div>
        </div>

        {/* Loading indicator for Brick */}
        {!brickLoaded && (
          <div className="text-center py-4">
            <Loader2 className="w-6 h-6 animate-spin text-blue-500 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">Loading secure payment form...</p>
          </div>
        )}

        {/* Processing Steps */}
        {processingStep !== 'form' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4"
          >
            <div className="flex items-center space-x-3">
              {processingStep === 'tokenizing' && (
                <>
                  <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                  <span className="text-blue-400">Securing payment details...</span>
                </>
              )}
              {processingStep === 'charging' && (
                <>
                  <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                  <span className="text-blue-400">Processing payment...</span>
                </>
              )}
            </div>
          </motion.div>
        )}

        {/* Security Notice */}
        <div className="flex items-center space-x-3 text-sm text-gray-400 bg-white/5 rounded-xl p-3">
          <Shield className="w-4 h-4 text-green-500" />
          <span>Your card details are encrypted and never stored</span>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !brickLoaded || processingStep !== 'form'}
          className="w-full btn-glow py-4 text-lg font-semibold flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <CreditCard className="w-5 h-5" />
              <span>Pay {formatPrice(amount, currency)}</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}