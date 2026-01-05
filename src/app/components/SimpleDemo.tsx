'use client';

import { ArrowRight, DollarSign } from 'lucide-react';
import { memo } from 'react';

const SimpleDemo = memo(function SimpleDemo() {
  const demoCards = [
    { brand: 'Amazon', value: '$100', offer: '$95', percentage: '95%' },
    { brand: 'Apple', value: '$50', offer: '$46', percentage: '92%' },
    { brand: 'Steam', value: '$25', offer: '$22', percentage: '88%' },
  ];

  return (
    <section id="demo" className="py-20 bg-gray-900">
      <div className="container mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            See Your Potential Earnings
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Here's what you could earn right now with today's rates.
          </p>
        </div>

        {/* Demo Cards */}
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {demoCards.map((card, index) => (
              <div key={index} className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                <div className="text-center">
                  <h3 className="text-xl font-semibold text-white mb-2">{card.brand}</h3>
                  <div className="text-sm text-gray-400 mb-4">Gift Card Value</div>
                  <div className="text-2xl font-bold text-white mb-4">{card.value}</div>
                  
                  <div className="border-t border-gray-600 pt-4">
                    <div className="text-sm text-gray-400 mb-2">You Get</div>
                    <div className="text-2xl font-bold text-green-400 mb-2">{card.offer}</div>
                    <div className="text-sm text-blue-400">{card.percentage} of face value</div>
                  </div>
                  
                  <button className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold transition-colors">
                    Get Quote
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <DollarSign className="w-6 h-6 text-green-400" />
              <span className="text-2xl font-bold text-white">Total: $163 → $163</span>
            </div>
            <p className="text-gray-300 mb-6">
              Turn $175 in gift cards into $163 cash in under 5 minutes
            </p>
            <a
              href="#cta"
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-lg font-semibold transition-colors"
            >
              Start Trading Now
              <ArrowRight className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
});

export default SimpleDemo;