'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Crown, Sparkles, ArrowRight } from 'lucide-react';
import PaymentModal from './PaymentModal';

const pricingPlans = [
  {
    id: 'starter',
    name: 'Basic',
    price: 0,
    description: 'Free forever',
    features: [
      'Sell up to 5 gift cards per month',
      'Standard rates (85-90% of card value)',
      'Email support',
      'Basic mobile app'
    ]
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 9.99,
    description: 'Best value',
    features: [
      'Unlimited gift card sales',
      'Premium rates (90-95% of card value)',
      'Join betting pools with friends',
      'Priority support',
      'Advanced analytics'
    ],
    popular: true
  },
  {
    id: 'premium',
    name: 'VIP',
    price: 29.99,
    description: 'Maximum earnings',
    features: [
      'Everything in Pro',
      'VIP rates (95-98% of card value)',
      'Personal account manager',
      'Exclusive high-value betting pools',
      'Early access to new features'
    ]
  }
];

export default function CTASection() {
  const [paymentModal, setPaymentModal] = useState<{
    isOpen: boolean;
    plan?: typeof pricingPlans[0];
  }>({ isOpen: false });

  const handleSelectPlan = (plan: typeof pricingPlans[0]) => {
    setPaymentModal({ isOpen: true, plan });
  };

  return (
    <section id="cta" className="py-20 relative">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 via-transparent to-accent-500/10"></div>
      
      <div className="container mx-auto px-6 relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl md:text-6xl font-bold gradient-text mb-6">
            Start Making Money From Your Gift Cards
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Join thousands of people already earning extra cash. Turn unused gift cards into real money in minutes.
          </p>
        </motion.div>

        {/* Pricing Plans */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {pricingPlans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className={`relative glass-dark rounded-3xl p-8 text-center ${
                plan.popular ? 'ring-2 ring-primary-500 scale-105' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gradient-to-r from-primary-500 to-accent-500 px-4 py-2 rounded-full text-white text-sm font-semibold flex items-center space-x-1">
                    <Crown className="w-4 h-4" />
                    <span>Most Popular</span>
                  </div>
                </div>
              )}
              
              <div className="mb-6">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
                  plan.popular 
                    ? 'bg-gradient-to-r from-primary-500 to-accent-500'
                    : 'bg-gradient-to-r from-secondary-500 to-primary-500'
                }`}>
                  {plan.id === 'starter' && <Zap className="w-8 h-8 text-white" />}
                  {plan.id === 'pro' && <Crown className="w-8 h-8 text-white" />}
                  {plan.id === 'premium' && <Sparkles className="w-8 h-8 text-white" />}
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-gray-400 mb-4">{plan.description}</p>
                
                <div className="mb-6">
                  <span className="text-4xl font-bold text-white">
                    {plan.price === 0 ? 'FREE' : `$${plan.price}`}
                  </span>
                  {plan.price > 0 && <span className="text-gray-400">/month</span>}
                </div>
              </div>
              
              <ul className="space-y-3 mb-8 text-left">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0"></div>
                    <span className="text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <button
                onClick={() => handleSelectPlan(plan)}
                className={`w-full py-3 px-6 rounded-full font-semibold transition-all duration-300 flex items-center justify-center space-x-2 ${
                  plan.popular
                    ? 'btn-glow'
                    : 'glass border border-white/20 text-white hover:border-primary-500'
                }`}
              >
                <span>{plan.price === 0 ? 'Start Free' : 'Upgrade Now'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </div>

        {/* Additional CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center"
        >
          <p className="text-gray-400 mb-6">
            ✨ Start free, no credit card required • Upgrade anytime • Cancel anytime
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={() => handleSelectPlan(pricingPlans[0])} // Free plan as default
              className="btn-glow py-4 px-8 text-lg font-semibold flex items-center space-x-2"
            >
              <Zap className="w-5 h-5" />
              <span>Start Free Now</span>
            </button>
            
            <a
              href="#demo"
              className="glass px-8 py-4 text-lg font-semibold text-white rounded-full border-2 border-transparent hover:border-primary-500 transition-all duration-300"
            >
              See Example Trade
            </a>
          </div>
        </motion.div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={paymentModal.isOpen}
        onClose={() => setPaymentModal({ isOpen: false })}
        amount={paymentModal.plan?.price || 0}
        productName={paymentModal.plan?.name || ''}
        productDescription={paymentModal.plan?.description}
        subscriptionType="monthly"
        onSuccess={(data) => {
          console.log('Payment successful:', data);
          setPaymentModal({ isOpen: false });
        }}
        onError={(error) => {
          console.error('Payment failed:', error);
        }}
      />
    </section>
  );
}
