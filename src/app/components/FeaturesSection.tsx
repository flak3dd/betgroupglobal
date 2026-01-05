'use client';

import { Gift, Users, TrendingUp, Shield, Globe, Zap } from 'lucide-react';
import { memo } from 'react';

const FeaturesSection = memo(function FeaturesSection() {
  const features = [
    {
      icon: Gift,
      title: '1. Upload Your Cards',
      description: 'Take a photo or enter your gift card details. We support 500+ brands.',
    },
    {
      icon: TrendingUp,
      title: '2. Get Instant Quotes',
      description: 'See real-time offers for your cards. Better rates than competitors.',
    },
    {
      icon: Zap,
      title: '3. Get Paid Fast',
      description: 'Accept an offer and get paid in minutes via PayPal or bank transfer.',
    },
    {
      icon: Shield,
      title: 'Safe & Secure',
      description: 'Bank-level encryption protects your cards. Money-back guarantee.',
    },
  ];

  return (
    <section id="features" className="py-20 bg-gray-800">
      <div className="container mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            How It Works
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Simple gift card trading that makes you money. No confusing terms,
            no hidden fees, just better rates for your cards.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-gray-700 p-6 rounded-lg">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              
              <h3 className="text-xl font-semibold text-white mb-3">
                {feature.title}
              </h3>
              
              <p className="text-gray-300 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

export default FeaturesSection;
