'use client';

import { useEffect, useState, Suspense } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Download, ArrowRight, Copy, Check } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

function PaymentSuccessContent() {
  const [copied, setCopied] = useState(false);
  const searchParams = useSearchParams();
  const [paymentDetails, setPaymentDetails] = useState<any>(null);

  // Get payment details from URL parameters
  const uid = searchParams.get('uid');
  const ref = searchParams.get('ref');
  const goodsid = searchParams.get('goodsid');

  useEffect(() => {
    // You could fetch additional payment details here
    if (ref) {
      setPaymentDetails({
        reference: ref,
        userId: uid,
        productId: goodsid,
        timestamp: new Date().toISOString()
      });
    }
  }, [ref, uid, goodsid]);

  const handleCopyReference = () => {
    if (ref) {
      navigator.clipboard.writeText(ref);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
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
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 mb-8 mx-auto"
          >
            <CheckCircle className="w-12 h-12 text-white" />
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="glass-dark rounded-3xl p-8 md:p-12 mb-8"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Payment Successful!
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              Thank you for your purchase. Your payment has been processed successfully.
            </p>

            {/* Payment Details */}
            {paymentDetails && (
              <div className="bg-white/5 rounded-2xl p-6 mb-8 text-left">
                <h3 className="text-lg font-semibold text-white mb-4">Payment Details</h3>
                <div className="space-y-3">
                  {paymentDetails.reference && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Transaction ID:</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-white font-mono text-sm">
                          {paymentDetails.reference}
                        </span>
                        <button
                          onClick={handleCopyReference}
                          className="p-1 rounded hover:bg-white/10 transition-colors"
                        >
                          {copied ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : (
                            <Copy className="w-4 h-4 text-gray-400" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                  {paymentDetails.userId && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">User ID:</span>
                      <span className="text-white font-mono text-sm">
                        {paymentDetails.userId}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Status:</span>
                    <span className="text-green-500 font-semibold">Completed</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Date:</span>
                    <span className="text-white">
                      {new Date().toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Next Steps */}
            <div className="bg-primary-500/10 border border-primary-500/20 rounded-2xl p-6 mb-8">
              <h3 className="text-lg font-semibold text-white mb-3">What's Next?</h3>
              <ul className="space-y-2 text-gray-300 text-left">
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                  <span>Your access has been activated immediately</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                  <span>A confirmation email will be sent shortly</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                  <span>You can start using our platform immediately</span>
                </li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/dashboard" className="btn-glow py-3 px-8 text-lg font-semibold flex items-center justify-center space-x-2">
                <Download className="w-5 h-5" />
                <span>Access Dashboard</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              
              <Link
                href="/"
                className="glass px-8 py-3 text-lg font-semibold text-white rounded-full border-2 border-transparent hover:border-primary-500 transition-all duration-300 flex items-center justify-center"
              >
                Back to Home
              </Link>
            </div>
          </motion.div>

          {/* Support Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="text-center text-gray-400"
          >
            <p>
              Need help? Contact our{' '}
              <Link href="/support" className="text-primary-500 hover:text-primary-400 transition-colors">
                support team
              </Link>
            </p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

// Loading component
function PaymentSuccessLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-surface to-surface-light flex items-center justify-center p-6">
      <div className="container mx-auto max-w-2xl">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 mb-8 mx-auto animate-pulse" />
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
export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentSuccessLoading />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
