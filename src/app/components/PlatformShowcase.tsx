'use client';

import { motion } from 'framer-motion';
import { 
  Smartphone, 
  Monitor, 
  Zap, 
  Shield, 
  TrendingUp, 
  Users, 
  Globe, 
  CreditCard,
  BarChart3,
  Gamepad2,
  ChevronRight,
  Play
} from 'lucide-react';
import { useState } from 'react';

export default function PlatformShowcase() {
  const [activeFeature, setActiveFeature] = useState(0);

  const platformFeatures = [
    {
      id: 'trading',
      title: 'Advanced Trading Engine',
      description: 'Real-time gift card trading with instant price updates and market analytics.',
      icon: TrendingUp,
      image: '/api/placeholder/600/400',
      highlights: ['Real-time pricing', 'Smart matching', 'Instant settlements']
    },
    {
      id: 'betting',
      title: 'Social Betting Groups',
      description: 'Create or join betting communities with friends and compete for rewards.',
      icon: Users,
      image: '/api/placeholder/600/400',
      highlights: ['Group challenges', 'Leaderboards', 'Social rewards']
    },
    {
      id: 'security',
      title: 'Enterprise Security',
      description: 'Bank-level security with multi-layer encryption and fraud protection.',
      icon: Shield,
      image: '/api/placeholder/600/400',
      highlights: ['256-bit encryption', 'Multi-factor auth', 'Fraud detection']
    },
    {
      id: 'analytics',
      title: 'Smart Analytics',
      description: 'Advanced insights and predictions to maximize your trading profits.',
      icon: BarChart3,
      image: '/api/placeholder/600/400',
      highlights: ['Market insights', 'Profit tracking', 'Trend analysis']
    }
  ];

  const deviceFeatures = [
    {
      icon: Smartphone,
      title: 'Mobile First',
      description: 'Native iOS and Android apps with full platform functionality'
    },
    {
      icon: Monitor,
      title: 'Desktop Power',
      description: 'Advanced web platform with professional trading tools'
    },
    {
      icon: Gamepad2,
      title: 'Gaming Integration',
      description: 'Direct integration with major gaming platforms and stores'
    },
    {
      icon: Globe,
      title: 'Global Access',
      description: 'Available in 195+ countries with local payment methods'
    }
  ];

  const stats = [
    { value: '500+', label: 'Supported Retailers', subtext: 'Major brands worldwide' },
    { value: '24/7', label: 'Live Trading', subtext: 'Never miss an opportunity' },
    { value: '<1s', label: 'Transaction Time', subtext: 'Lightning-fast settlements' },
    { value: '99.9%', label: 'Uptime SLA', subtext: 'Enterprise reliability' }
  ];

  return (
    <section id="platform" className="section relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 via-transparent to-secondary-500/5" />
      <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      
      <div className="container relative">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="section-header"
        >
          <h2 className="text-5xl md:text-6xl font-bold gradient-text">
            Platform Showcase
          </h2>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto text-spacing-lg">
            Experience the most advanced gift card gaming platform ever created. 
            Built with cutting-edge technology and designed for maximum profitability.
          </p>
        </motion.div>

        {/* Interactive Platform Demo */}
        <div className="grid lg:grid-cols-2 gap-12 mb-20">
          {/* Feature Tabs */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="space-y-4"
          >
            <div className="flex items-center space-x-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-accent-500 rounded-2xl flex-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">Platform Features</h3>
                <p className="text-gray-400">Explore our powerful capabilities</p>
              </div>
            </div>

            {platformFeatures.map((feature, index) => (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                onClick={() => setActiveFeature(index)}
                className={`card cursor-pointer transition-all duration-300 hover:scale-102 ${
                  activeFeature === index 
                    ? 'ring-2 ring-primary-500 bg-primary-500/10' 
                    : 'hover:ring-1 hover:ring-white/20'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-xl flex-center transition-colors ${
                    activeFeature === index 
                      ? 'bg-primary-500' 
                      : 'bg-gray-700'
                  }`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-white mb-1">{feature.title}</h4>
                    <p className="text-gray-400 text-sm">{feature.description}</p>
                    
                    <div className="flex flex-wrap gap-2 mt-3">
                      {feature.highlights.map((highlight, i) => (
                        <span key={i} className="text-xs bg-white/10 px-2 py-1 rounded-full text-gray-300">
                          {highlight}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <ChevronRight className={`w-5 h-5 transition-transform ${
                    activeFeature === index ? 'rotate-90 text-primary-500' : 'text-gray-400'
                  }`} />
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Feature Display */}
          <motion.div
            key={activeFeature}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            <div className="card-lg glass-dark relative overflow-hidden group">
              {/* Mock Interface */}
              <div className="aspect-video bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl mb-6 relative overflow-hidden">
                {/* Browser Chrome */}
                <div className="flex items-center space-x-2 p-4 border-b border-gray-700">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <div className="flex-1 bg-gray-800 rounded-lg px-3 py-1 ml-4">
                    <span className="text-xs text-gray-400">platform.betgroupglobal.com</span>
                  </div>
                </div>
                
                {/* Platform Interface Mockup */}
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-accent-500 rounded-lg" />
                      <div>
                        <div className="w-24 h-3 bg-gray-600 rounded mb-2" />
                        <div className="w-16 h-2 bg-gray-700 rounded" />
                      </div>
                    </div>
                    <div className="w-20 h-8 bg-primary-500 rounded-lg" />
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="aspect-square bg-gray-700/50 rounded-lg p-3">
                        <div className="w-full h-2 bg-gray-600 rounded mb-2" />
                        <div className="w-3/4 h-2 bg-gray-700 rounded" />
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-16 h-16 bg-white/90 rounded-full flex-center cursor-pointer hover:scale-110 transition-transform">
                    <Play className="w-6 h-6 text-gray-900 ml-1" />
                  </div>
                </div>
              </div>
              
              <div className="text-center">
                <h4 className="text-xl font-bold text-white mb-3">
                  {platformFeatures[activeFeature].title}
                </h4>
                <p className="text-gray-300 text-spacing-lg">
                  {platformFeatures[activeFeature].description}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Device Compatibility */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-20"
        >
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-white mb-4">Available Everywhere</h3>
            <p className="text-gray-300 text-lg">Access your trading platform on any device, anywhere in the world.</p>
          </div>
          
          <div className="grid-system grid-4 grid-gap-lg">
            {deviceFeatures.map((device, index) => (
              <motion.div
                key={device.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="card text-center group cursor-pointer"
              >
                <div className="w-16 h-16 bg-gradient-to-r from-secondary-500 to-primary-500 rounded-2xl flex-center mb-6 mx-auto group-hover:animate-pulse">
                  <device.icon className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-lg font-bold text-white mb-3">{device.title}</h4>
                <p className="text-gray-300 text-sm text-spacing-lg">{device.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Platform Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="card-lg glass-dark"
        >
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-white mb-4">Platform Performance</h3>
            <p className="text-gray-300 text-lg">Built for speed, reliability, and global scale.</p>
          </div>
          
          <div className="grid-system grid-4 grid-gap-xl">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl font-bold gradient-text mb-2">{stat.value}</div>
                <div className="text-white font-semibold mb-1">{stat.label}</div>
                <div className="text-gray-400 text-sm text-spacing-md">{stat.subtext}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
