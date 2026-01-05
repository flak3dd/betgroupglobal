'use client';

import { motion } from 'framer-motion';
import { 
  Users, 
  TrendingUp, 
  Globe, 
  CreditCard,
  DollarSign,
  Clock,
  Shield,
  Trophy,
  Zap,
  Star,
  Target,
  Award,
  Activity,
  BarChart3,
  Smartphone,
  Calendar
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function StatsSection() {
  const [counters, setCounters] = useState({
    users: 0,
    trades: 0,
    volume: 0,
    countries: 0,
    uptime: 0,
    satisfaction: 0
  });

  const finalStats = {
    users: 125000,
    trades: 2500000,
    volume: 450000000,
    countries: 195,
    uptime: 99.9,
    satisfaction: 4.8
  };

  const liveStats = [
    {
      icon: Users,
      title: 'Active Users',
      value: counters.users.toLocaleString(),
      subtitle: 'Traders worldwide',
      gradient: 'from-blue-500 to-cyan-500',
      suffix: '+',
      description: 'Growing community of gift card traders'
    },
    {
      icon: TrendingUp,
      title: 'Total Trades',
      value: counters.trades.toLocaleString(),
      subtitle: 'Completed transactions',
      gradient: 'from-green-500 to-emerald-500',
      suffix: '+',
      description: 'Successful trades processed on our platform'
    },
    {
      icon: DollarSign,
      title: 'Trading Volume',
      value: `$${(counters.volume / 1000000).toFixed(0)}M`,
      subtitle: 'Total value traded',
      gradient: 'from-yellow-500 to-orange-500',
      suffix: '+',
      description: 'Combined value of all gift card trades'
    },
    {
      icon: Globe,
      title: 'Countries',
      value: counters.countries.toString(),
      subtitle: 'Global presence',
      gradient: 'from-purple-500 to-pink-500',
      suffix: '',
      description: 'Countries where our platform is available'
    },
    {
      icon: Clock,
      title: 'Uptime',
      value: `${counters.uptime.toFixed(1)}%`,
      subtitle: 'System reliability',
      gradient: 'from-indigo-500 to-blue-500',
      suffix: '',
      description: 'Platform availability and reliability'
    },
    {
      icon: Star,
      title: 'User Rating',
      value: counters.satisfaction.toFixed(1),
      subtitle: 'Customer satisfaction',
      gradient: 'from-pink-500 to-rose-500',
      suffix: '/5',
      description: 'Average user rating across all platforms'
    }
  ];

  const marketStats = [
    { label: 'Cards Listed', value: '45,000+', change: '+12%', positive: true },
    { label: 'Retailers', value: '500+', change: '+5%', positive: true },
    { label: 'Avg. Trade Time', value: '< 30s', change: '-15%', positive: true },
    { label: 'Success Rate', value: '99.2%', change: '+0.3%', positive: true }
  ];

  const achievements = [
    {
      icon: Trophy,
      title: 'Industry Leader',
      description: '#1 Gift Card Trading Platform',
      badge: 'Gold'
    },
    {
      icon: Shield,
      title: 'Security Certified',
      description: 'SOC 2 Type II Compliant',
      badge: 'Verified'
    },
    {
      icon: Award,
      title: 'Innovation Award',
      description: 'Best Fintech Platform 2024',
      badge: 'Winner'
    },
    {
      icon: Target,
      title: 'Customer Choice',
      description: 'Highest User Satisfaction',
      badge: 'Premium'
    }
  ];

  useEffect(() => {
    const duration = 3000; // 3 seconds
    const steps = 60;
    const interval = duration / steps;

    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);

      setCounters({
        users: Math.floor(finalStats.users * easeOutQuart),
        trades: Math.floor(finalStats.trades * easeOutQuart),
        volume: Math.floor(finalStats.volume * easeOutQuart),
        countries: Math.floor(finalStats.countries * easeOutQuart),
        uptime: finalStats.uptime * easeOutQuart,
        satisfaction: finalStats.satisfaction * easeOutQuart
      });

      if (step >= steps) {
        clearInterval(timer);
      }
    }, interval);

    return () => clearInterval(timer);
  }, []);

  return (
    <section id="stats" className="section relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent-500/5 via-transparent to-secondary-500/5" />
      <div className="absolute top-1/3 left-1/5 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/5 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      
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
            Platform Statistics
          </h2>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto text-spacing-lg">
            Real-time insights into our growing platform. Join millions of users who trust 
            BetGroupGlobal for their gift card trading and betting needs.
          </p>
        </motion.div>

        {/* Main Stats Grid */}
        <div className="grid-system grid-3 grid-gap-lg mb-20">
          {liveStats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="card glass-dark text-center group cursor-pointer relative overflow-hidden"
            >
              {/* Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
              
              <div className="relative z-10">
                <div className={`w-16 h-16 bg-gradient-to-r ${stat.gradient} rounded-2xl flex-center mx-auto mb-6 group-hover:animate-pulse`}>
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
                
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">
                  {stat.value}{stat.suffix}
                </div>
                
                <h3 className="text-xl font-semibold text-white mb-2">{stat.title}</h3>
                <p className="text-gray-400 text-sm mb-4">{stat.subtitle}</p>
                <p className="text-gray-300 text-xs text-spacing-lg">{stat.description}</p>
              </div>
              
              {/* Hover Effect Border */}
              <div className="absolute inset-0 rounded-3xl border-2 border-transparent group-hover:border-primary-500/30 transition-colors duration-300" />
            </motion.div>
          ))}
        </div>

        {/* Market Performance */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="card-lg glass-dark mb-20"
        >
          <div className="text-center mb-12">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-3xl font-bold text-white">Market Performance</h3>
            </div>
            <p className="text-gray-300 text-lg text-spacing-lg">Real-time platform metrics and performance indicators</p>
          </div>
          
          <div className="grid-system grid-4 grid-gap-lg">
            {marketStats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center p-6 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors duration-300"
              >
                <div className="text-3xl font-bold text-white mb-2">{stat.value}</div>
                <div className="text-gray-300 text-sm mb-3">{stat.label}</div>
                <div className={`flex items-center justify-center space-x-1 text-sm font-semibold ${
                  stat.positive ? 'text-green-400' : 'text-red-400'
                }`}>
                  <Activity className="w-4 h-4" />
                  <span>{stat.change}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Achievements & Certifications */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mb-20"
        >
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-white mb-4">Awards & Recognition</h3>
            <p className="text-gray-300 text-lg text-spacing-lg">Industry recognition and platform achievements</p>
          </div>
          
          <div className="grid-system grid-4 grid-gap-lg">
            {achievements.map((achievement, index) => (
              <motion.div
                key={achievement.title}
                initial={{ opacity: 0, rotateY: 45 }}
                whileInView={{ opacity: 1, rotateY: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                whileHover={{ scale: 1.05, rotateY: 5 }}
                className="card text-center group relative overflow-hidden"
              >
                <div className="absolute top-4 right-4">
                  <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black text-xs font-bold px-2 py-1 rounded-full">
                    {achievement.badge}
                  </span>
                </div>
                
                <div className="w-16 h-16 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl flex-center mx-auto mb-6 group-hover:animate-bounce">
                  <achievement.icon className="w-8 h-8 text-white" />
                </div>
                
                <h4 className="text-lg font-bold text-white mb-3">{achievement.title}</h4>
                <p className="text-gray-300 text-sm text-spacing-lg">{achievement.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Live Activity Feed */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="card-lg glass-dark"
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-accent-500 rounded-2xl flex-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">Live Platform Activity</h3>
                <p className="text-gray-400">Real-time trading and user activity</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-green-400">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium">Live</span>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-white font-semibold mb-4 flex items-center space-x-2">
                <CreditCard className="w-5 h-5 text-primary-400" />
                <span>Recent Trades</span>
              </h4>
              <div className="space-y-3">
                {['Amazon $100 → $98.50', 'Apple $50 → $49.75', 'Steam $25 → $26.20', 'Netflix $15 → $15.10'].map((trade, index) => (
                  <motion.div
                    key={trade}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.5 }}
                    className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
                  >
                    <span className="text-gray-300 text-sm">{trade}</span>
                    <span className="text-green-400 text-xs">✓ Completed</span>
                  </motion.div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4 flex items-center space-x-2">
                <Users className="w-5 h-5 text-secondary-400" />
                <span>Active Users</span>
              </h4>
              <div className="space-y-3">
                {['New York', 'London', 'Tokyo', 'Sydney'].map((location, index) => (
                  <motion.div
                    key={location}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.3 }}
                    className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
                  >
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                      <span className="text-gray-300 text-sm">{location}</span>
                    </div>
                    <span className="text-blue-400 text-xs">{Math.floor(Math.random() * 500 + 100)} users</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
