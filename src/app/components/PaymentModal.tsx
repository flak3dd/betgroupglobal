'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Loader2, ExternalLink, Shield, CheckCircle, Globe, AlertTriangle } from 'lucide-react';
import BrickCardForm from './BrickCardForm';
import { PaymentErrorBoundary } from '../../components/ErrorBoundary';
import { useComponentPerformance } from '../../hooks/usePerformance';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  currency?: string;
  productName: string;
  productDescription?: string;
  userId?: string;
  subscriptionType?: 'monthly' | 'yearly' | 'trial';
  onSuccess?: (paymentData: any) => void;
  onError?: (error: string) => void;
}

export default function PaymentModal({
  isOpen,
  onClose,
  amount,
  currency = 'USD',
  productName,
  productDescription,
  userId,
  subscriptionType,
  onSuccess,
  onError
}: PaymentModalProps) {
  const [loading, setLoading] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [showIframe, setShowIframe] = useState(false);
  const [email, setEmail] = useState('');
  const [paymentStep, setPaymentStep] = useState<'details' | 'processing' | 'redirect'>('details');
  const [paymentMethod, setPaymentMethod] = useState<'checkout' | 'brick'>('checkout');
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  // Performance monitoring
  const { trackInteraction } = useComponentPerformance('PaymentModal');

  // Client-side callback handling for Paymentwall postMessage events
  useEffect(() => {
    const handlePaymentMessage = (event: MessageEvent) => {
      // Verify origin for security
      if (!event.origin.includes('paymentwall.com')) {
        return;
      }

      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        
        if (data.type === 'payment') {
          console.log('Payment event received:', data);
          
          switch (data.status) {
            case 'success':
              console.log('Payment completed successfully');
              onSuccess?.(data);
              setPaymentStep('redirect');
              break;
            case 'failed':
            case 'cancelled':
              console.log('Payment failed or cancelled:', data.reason);
              onError?.(data.reason || 'Payment failed');
              break;
            case 'pending':
              console.log('Payment is pending');
              // Handle pending state if needed
              break;
          }
        }
      } catch (error) {
        console.error('Error parsing payment message:', error);
      }
    };

    // Add event listener for postMessage events
    window.addEventListener('message', handlePaymentMessage);
    
    // Cleanup
    return () => {
      window.removeEventListener('message', handlePaymentMessage);
    };
  }, [onSuccess, onError]);

  const handleBrickSuccess = useCallback((chargeData: any) => {
    const stopTracking = trackInteraction('payment_success');
    onSuccess?.(chargeData);
    stopTracking();
  }, [onSuccess, trackInteraction]);

  const handleBrickError = useCallback((error: string) => {
    const stopTracking = trackInteraction('payment_error');
    setError(error);
    onError?.(error);
    stopTracking();
  }, [onError, trackInteraction]);

  const validateInputs = useCallback(() => {
    if (!amount || amount <= 0) {
      throw new Error('Invalid amount: must be greater than 0');
    }
    if (!productName || productName.trim().length === 0) {
      throw new Error('Product name is required');
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Please enter a valid email address');
    }
    if (!['USD', 'EUR', 'GBP'].includes(currency)) {
      throw new Error('Unsupported currency');
    }
  }, [amount, productName, email, currency]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const handleRetry = useCallback(() => {
    setRetryCount(prev => prev + 1);
    clearError();
    setPaymentStep('details');
  }, [clearError]);

  const handleCreatePayment = async () => {
    const stopTracking = trackInteraction('create_payment');
    
    try {
      // Clear any previous errors
      clearError();
      
      // Validate inputs
      validateInputs();
      
      setLoading(true);
      setPaymentStep('processing');
      
      const response = await fetch('/api/payment/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount,
          currency,
          productName,
          userId: userId || `user_${Date.now()}`,
          email: email || undefined,
          subscriptionType
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setPaymentUrl(data.paymentUrl);
        setPaymentStep('redirect');
        
        // Redirect to Paymentwall checkout
        const popup = window.open(
          data.paymentUrl, 
          '_blank', 
          'width=800,height=600,scrollbars=yes,resizable=yes'
        );
        
        if (!popup) {
          throw new Error('Popup blocked. Please allow popups and try again.');
        }
        
      } else {
        throw new Error(data.error || 'Failed to create payment');
      }
    } catch (error) {
      console.error('Payment creation error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Payment failed';
      setError(errorMessage);
      onError?.(errorMessage);
      setPaymentStep('details'); // Go back to details step
    } finally {
      setLoading(false);
      stopTracking();
    }
  };

  const formatPrice = (price: number, curr: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: curr,
    }).format(price);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="glass-dark rounded-3xl p-8 relative overflow-hidden">
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-colors z-10"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>

              {/* Payment Method Selector */}
              {paymentStep === 'details' && (
                <div className="flex bg-white/5 rounded-2xl p-1 mb-6">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('checkout')}
                    className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
                      paymentMethod === 'checkout'
                        ? 'bg-primary-500 text-white'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <Globe className="w-4 h-4" />
                    <span>Multiple Methods</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('brick')}
                    className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
                      paymentMethod === 'brick'
                        ? 'bg-primary-500 text-white'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Direct Card</span>
                  </button>
                </div>
              )}

              {/* Error Display */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6"
                >
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-red-400">Payment Error</h3>
                      <p className="text-xs text-red-300 mt-1">{error}</p>
                    </div>
                    <button
                      onClick={clearError}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {retryCount > 0 && (
                    <div className="mt-3">
                      <button
                        onClick={handleRetry}
                        className="text-sm text-red-400 hover:text-red-300 underline"
                      >
                        Try again ({retryCount + 1}/3)
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Header */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 mb-4">
                  {paymentMethod === 'checkout' ? (
                    <Globe className="w-8 h-8 text-white" />
                  ) : (
                    <CreditCard className="w-8 h-8 text-white" />
                  )}
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  {subscriptionType ? 'Subscribe' : 'Secure Payment'}
                </h2>
                <p className="text-gray-400">
                  {paymentMethod === 'checkout' 
                    ? 'Complete your purchase securely'
                    : 'Direct credit card processing'
                  }
                </p>
              </div>

              {paymentStep === 'details' && paymentMethod === 'checkout' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  {/* Product Info */}
                  <div className="bg-white/5 rounded-2xl p-4">
                    <h3 className="font-semibold text-white mb-2">{productName}</h3>
                    {productDescription && (
                      <p className="text-gray-400 text-sm mb-3">{productDescription}</p>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">
                        {subscriptionType ? `${subscriptionType} subscription` : 'One-time payment'}
                      </span>
                      <span className="text-xl font-bold text-primary-500">
                        {formatPrice(amount, currency)}
                        {subscriptionType && <span className="text-sm text-gray-400">/{subscriptionType === 'monthly' ? 'mo' : 'yr'}</span>}
                      </span>
                    </div>
                  </div>

                  {/* Email input */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                      Email Address (optional)
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl glass border border-white/10 text-white placeholder-gray-500 focus:border-primary-500 focus:outline-none transition-colors"
                      placeholder="your@email.com"
                    />
                  </div>

                  {/* Security note */}
                  <div className="flex items-center space-x-3 text-sm text-gray-400">
                    <Shield className="w-4 h-4 text-primary-500" />
                    <span>Secured by Paymentwall • SSL Encrypted</span>
                  </div>

                  {/* Payment button */}
                  <button
                    onClick={handleCreatePayment}
                    disabled={loading}
                    className="w-full btn-glow py-4 text-lg font-semibold flex items-center justify-center space-x-2"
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
                </motion.div>
              )}

              {paymentStep === 'processing' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-8"
                >
                  <Loader2 className="w-12 h-12 animate-spin text-primary-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Setting up your payment...
                  </h3>
                  <p className="text-gray-400">
                    Please wait while we prepare your secure checkout
                  </p>
                </motion.div>
              )}

              {paymentStep === 'details' && paymentMethod === 'brick' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <PaymentErrorBoundary>
                    <BrickCardForm
                      amount={amount}
                      currency={currency}
                      productName={productName}
                      onSuccess={handleBrickSuccess}
                      onError={handleBrickError}
                    />
                  </PaymentErrorBoundary>
                </motion.div>
              )}

              {paymentStep === 'redirect' && paymentUrl && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-8"
                >
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Payment window opened
                  </h3>
                  <p className="text-gray-400 mb-6">
                    Complete your payment in the new window that opened
                  </p>
                  
                  <div className="space-y-3">
                    <button
                      onClick={() => window.open(paymentUrl, '_blank', 'width=800,height=600')}
                      className="w-full btn-glow py-3 flex items-center justify-center space-x-2"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Reopen Payment Window</span>
                    </button>
                    
                    <button
                      onClick={onClose}
                      className="w-full glass px-6 py-3 text-white font-medium rounded-full hover:bg-white/10 transition-colors"
                    >
                      I'll complete payment later
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Iframe option (alternative to popup) */}
              {showIframe && paymentUrl && (
                <div className="mt-6">
                  <iframe
                    src={paymentUrl}
                    className="w-full h-96 rounded-xl border border-white/10"
                    title="Payment Checkout"
                    allow="payment; popups"
                  />
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}