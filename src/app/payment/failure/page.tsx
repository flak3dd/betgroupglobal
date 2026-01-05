'use client';

import { useEffect, useState, Suspense } from 'react';
import { motion } from 'framer-motion';
import { XCircle, RefreshCw, ArrowLeft, AlertCircle, Mail } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

function PaymentFailureContent() {
  const searchParams = useSearchParams();
  const [failureDetails, setFailureDetails] = useState<any>(null);

  // Get failure details from URL parameters
  const reason = searchParams.get('reason');
  const ref = searchParams.get('ref');
  const uid = searchParams.get('uid');

  useEffect(() => {
    setFailureDetails({
      reason: reason || 'Unknown error',
      reference: ref,
      userId: uid,
      timestamp: new Date().toISOString()
    });
  }, [reason, ref, uid]);

  const getErrorMessage = (errorReason: string) => {
    const errorMessages: Record<string, string> = {
      'declined': 'Your payment was declined by your bank. Please try a different payment method.',
      'insufficient_funds': 'Insufficient funds in your account. Please check your balance and try again.',
      'expired_card': 'Your payment card has expired. Please use a different card.',
      'invalid_card': 'Invalid card details. Please check your card information and try again.',
      'processing_error': 'There was an error processing your payment. Please try again later.',
      'cancelled': 'Payment was cancelled. You can try again whenever you\'re ready.',
      'timeout': 'Payment timed out. Please try again.',
      'fraud_suspected': 'Payment blocked for security reasons. Please contact your bank.',
    };

    return errorMessages[errorReason.toLowerCase()] || 'An unexpected error occurred during payment processing.';
  };

  const getRetryRecommendation = (errorReason: string) => {
    const recommendations: Record<string, string[]> = {
      'declined': [
        'Try a different payment method',
        'Contact your bank to authorize the transaction',
        'Check if there are any spending limits'
      ],
      'insufficient_funds': [
        'Add funds to your account',
        'Try a different payment method',
        'Check your account balance'
      ],
      'expired_card': [
        'Use an active payment card',
        'Update your payment information',
        'Try a different payment method'
      ],
      'invalid_card': [
        'Double-check your card details',
        'Ensure your card supports online payments',
        'Try a different payment method'
      ],
      'cancelled': [
        'Complete the payment process',
        'Ensure you don\'t close the payment window',
        'Contact support if you need assistance'
      ]
    };

    return recommendations[errorReason.toLowerCase()] || [
      'Try again in a few minutes',
      'Use a different payment method',
      'Contact our support team for assistance'
    ];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-surface to-surface-light flex items-center justify-center p-6">
      <div className="container mx-auto max-w-2xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-center"
        >
          {/* Failure Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-r from-red-500 to-rose-500 mb-8 mx-auto"
          >
            <XCircle className="w-12 h-12 text-white" />
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="glass-dark rounded-3xl p-8 md:p-12 mb-8"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Payment Failed
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              We couldn't process your payment. Don't worry, no charges were made.
            </p>

            {/* Error Details */}
            {failureDetails && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 mb-8">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
                  <div className="text-left">
                    <h3 className="text-lg font-semibold text-white mb-2">What happened?</h3>
                    <p className="text-gray-300 mb-4">
                      {getErrorMessage(failureDetails.reason)}
                    </p>
                    
                    {failureDetails.reference && (
                      <p className="text-sm text-gray-400">
                        Reference: <span className="font-mono">{failureDetails.reference}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Recommendations */}
            {failureDetails && (
              <div className="bg-white/5 rounded-2xl p-6 mb-8 text-left">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <RefreshCw className="w-5 h-5 mr-2 text-primary-500" />
                  What you can do:
                </h3>
                <ul className="space-y-2 text-gray-300">
                  {getRetryRecommendation(failureDetails.reason).map((recommendation, index) => (
                    <li key={index} className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0"></div>
                      <span>{recommendation}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
              <button
                onClick={() => window.history.back()}
                className="btn-glow py-3 px-8 text-lg font-semibold flex items-center justify-center space-x-2"
              >
                <RefreshCw className="w-5 h-5" />
                <span>Try Again</span>
              </button>
              
              <Link
                href="/"
                className="glass px-8 py-3 text-lg font-semibold text-white rounded-full border-2 border-transparent hover:border-primary-500 transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back to Home</span>
              </Link>
            </div>

            {/* Contact Support */}
            <div className="bg-primary-500/10 border border-primary-500/20 rounded-2xl p-6">
              <div className="flex items-center justify-center space-x-3 mb-3">
                <Mail className="w-5 h-5 text-primary-500" />
                <h3 className="text-lg font-semibold text-white">Need Help?</h3>
              </div>
              <p className="text-gray-300 mb-4">
                If you continue to experience issues, our support team is here to help.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/support"
                  className="glass px-6 py-2 text-primary-400 font-medium rounded-full hover:bg-primary-500/10 transition-colors"
                >
                  Contact Support
                </Link>
                <Link
                  href="/faq"
                  className="glass px-6 py-2 text-gray-300 font-medium rounded-full hover:bg-white/10 transition-colors"
                >
                  View FAQ
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Additional Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="text-center text-gray-400"
          >
            <p className="mb-2">
              Your payment information is secure and was not stored.
            </p>
            <p className="text-sm">
              All transactions are protected by industry-standard encryption.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

// Loading component
function PaymentFailureLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-surface to-surface-light flex items-center justify-center p-6">
      <div className="container mx-auto max-w-2xl">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-r from-red-500 to-rose-500 mb-8 mx-auto animate-pulse" />
          <div className="glass-dark rounded-3xl p-8 md:p-12 mb-8">
            <div className="h-12 bg-gray-700/20 rounded-lg mb-4 animate-pulse" />
            <div className="h-6 bg-gray-700/20 rounded-lg mb-8 max-w-md mx-auto animate-pulse" />
            <div className="space-y-4">
              <div className="h-4 bg-gray-700/20 rounded animate-pulse" />
              <div className="h-4 bg-gray-700/20 rounded animate-pulse" />
              <div className="h-4 bg-gray-700/20 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Main export with Suspense wrapper
export default function PaymentFailurePage() {
  return (
    <Suspense fallback={<PaymentFailureLoading />}>
      <PaymentFailureContent />
    </Suspense>
  );
}
