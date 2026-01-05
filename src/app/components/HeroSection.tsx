'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Zap } from 'lucide-react';
import { memo } from 'react';

const HeroSection = memo(function HeroSection() {
  const statsData = [
    { value: '500+', label: 'Supported Brands' },
    { value: '95%', label: 'Best Rates' },
    { value: '5min', label: 'Fast Payouts' },
    { value: '24/7', label: 'Always Open' },
  ];

  return (
    <section id="hero" className="py-20 md:py-32 bg-gradient-to-b from-gray-900 to-gray-800">
      <div className="container mx-auto px-6">
        <div className="text-center max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-blue-600/20 border border-blue-600/30 px-4 py-2 rounded-full mb-8">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span className="text-sm text-blue-300">Gift Card Trading Platform</span>
          </div>

          {/* Main headline */}
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Turn Your Gift Cards
            <br />
            Into <span className="text-blue-400">Real Money</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-gray-300 mb-10 leading-relaxed">
            Trade gift cards instantly. Get the best rates. 
            Simple, fast, and secure.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <a
              href="#cta"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Zap className="w-5 h-5" />
              Start Selling Cards
              <ArrowRight className="w-5 h-5" />
            </a>
            
            <button className="border border-gray-600 hover:border-gray-500 text-white px-8 py-4 rounded-lg font-semibold transition-colors">
              See How It Works
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {statsData.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white mb-2">{stat.value}</div>
                <div className="text-gray-400 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});

export default HeroSection;
