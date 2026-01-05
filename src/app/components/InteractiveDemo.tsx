'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  Pause, 
  RefreshCw, 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  Users,
  Zap,
  Crown,
  Gift,
  ChevronUp,
  ChevronDown,
  Star,
  Timer,
  Target
} from 'lucide-react';
import { useState, useEffect, useCallback, useMemo, memo } from 'react';

const InteractiveDemo = memo(function InteractiveDemo() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [portfolioValue, setPortfolioValue] = useState(1000);
  const [activeCard, setActiveCard] = useState(0);
  const [bettingAmount, setBettingAmount] = useState(50);

  const giftCards = useMemo(() => [
    { brand: 'Amazon', value: 100, trend: '95%', color: 'from-orange-500 to-yellow-500', price: 95.00 },
    { brand: 'Apple', value: 50, trend: '92%', color: 'from-gray-600 to-gray-800', price: 46.00 },
    { brand: 'Steam', value: 25, trend: '88%', color: 'from-blue-600 to-purple-600', price: 22.00 },
    { brand: 'Netflix', value: 15, trend: '85%', color: 'from-red-600 to-red-800', price: 12.75 },
    { brand: 'Spotify', value: 30, trend: '90%', color: 'from-green-500 to-green-700', price: 27.00 }
  ], []);

  const bettingGroups = useMemo(() => [
    { name: 'Card Collectors', members: 1247, pot: 2840, theme: 'Amazon vs Apple', status: 'live' },
    { name: 'Gaming Masters', members: 892, pot: 1950, theme: 'Steam Surge', status: 'forming' },
    { name: 'Entertainment Hub', members: 2103, pot: 4200, theme: 'Netflix Rally', status: 'live' },
  ], []);

  const demoSteps = useMemo(() => [
    {
      title: 'Upload Your Card',
      description: 'Take a photo or enter your gift card details from any major retailer.',
      action: 'Choose a card below to see instant pricing'
    },
    {
      title: 'Get Instant Quote',
      description: 'See how much cash you can get right now - usually 85-95% of face value.',
      action: 'Compare our rates with competitors'
    },
    {
      title: 'Get Paid Fast',
      description: 'Accept the offer and receive money in your account within minutes.',
      action: 'Money sent via PayPal, bank transfer, or crypto'
    }
  ], []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentStep((prev) => (prev + 1) % demoSteps.length);
        setActiveCard((prev) => (prev + 1) % giftCards.length);
        setPortfolioValue(prev => prev + Math.random() * 20 - 10);
      }, 3000);
    }
    
    return () => clearInterval(interval);
  }, [isPlaying, demoSteps.length, giftCards.length]);

  const handleTrade = useCallback((cardIndex: number) => {
    const card = giftCards[cardIndex];
    setPortfolioValue(prev => prev + (card.price - card.value) * 2);
  }, [giftCards]);

  const handlePlayToggle = useCallback(() => {
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const handleReset = useCallback(() => {
    setCurrentStep(0);
    setActiveCard(0);
    setPortfolioValue(1000);
    setBettingAmount(50);
  }, []);

  const handleBettingAmountChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setBettingAmount(Number(e.target.value));
  }, []);

  return (
    <section id="demo" className="section relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-secondary-500/5 via-transparent to-primary-500/5" />
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-secondary-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/3 left-1/3 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      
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
            See It In Action
          </h2>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto text-spacing-lg">
            Watch how easy it is to turn a $100 Amazon gift card into real cash.
            This is exactly what you'll see when you sell your cards.
          </p>
        </motion.div>

        {/* Demo Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex justify-center mb-12"
        >
          <div className="card flex items-center space-x-4">
            <button
              onClick={handlePlayToggle}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                isPlaying ? 'bg-red-500 hover:bg-red-600' : 'btn-glow'
              }`}
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              <span>{isPlaying ? 'Pause Demo' : 'Start Demo'}</span>
            </button>
            
            <button
              onClick={handleReset}
              className="flex items-center space-x-2 px-4 py-3 rounded-xl glass hover:glass-dark transition-all duration-300"
            >
              <RefreshCw className="w-5 h-5" />
              <span>Reset</span>
            </button>
            
            <div className="flex items-center space-x-2 px-4 py-3 rounded-xl bg-green-500/20 border border-green-500/30">
              <DollarSign className="w-5 h-5 text-green-400" />
              <span className="font-semibold text-green-400">
                ${portfolioValue.toFixed(2)}
              </span>
              <span className="text-green-300 text-sm">Portfolio</span>
            </div>
          </div>
        </motion.div>

        {/* Step Indicator */}
        <div className="flex justify-center mb-12">
          <div className="flex items-center space-x-4">
            {demoSteps.map((step, index) => (
              <div key={index} className="flex items-center">
                <div className={`w-12 h-12 rounded-full flex-center transition-all duration-300 ${
                  index === currentStep 
                    ? 'bg-primary-500 scale-110' 
                    : index < currentStep 
                      ? 'bg-green-500' 
                      : 'bg-gray-700'
                }`}>
                  <span className="text-white font-bold">{index + 1}</span>
                </div>
                {index < demoSteps.length - 1 && (
                  <div className={`w-16 h-1 mx-2 transition-colors duration-300 ${
                    index < currentStep ? 'bg-green-500' : 'bg-gray-700'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Current Step Info */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="card-lg glass-dark text-center mb-12"
          >
            <h3 className="text-2xl font-bold text-white mb-3">{demoSteps[currentStep].title}</h3>
            <p className="text-gray-300 mb-4 text-spacing-lg">{demoSteps[currentStep].description}</p>
            <p className="text-primary-400 font-medium">{demoSteps[currentStep].action}</p>
          </motion.div>
        </AnimatePresence>

        {/* Demo Interface */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Gift Card Trading */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="card-lg glass-dark"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-accent-500 rounded-2xl flex-center">
                <Gift className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Gift Card Market</h3>
                <p className="text-gray-400 text-sm">Live trading prices</p>
              </div>
            </div>
            
            <div className="space-y-3">
              {giftCards.map((card, index) => (
                <motion.div
                  key={card.brand}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => handleTrade(index)}
                  className={`p-4 rounded-2xl cursor-pointer transition-all duration-300 hover:scale-102 ${
                    index === activeCard && isPlaying
                      ? 'bg-primary-500/20 border-2 border-primary-500'
                      : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-12 h-8 bg-gradient-to-r ${card.color} rounded-lg flex-center`}>
                        <span className="text-white text-xs font-bold">{card.brand[0]}</span>
                      </div>
                      <div>
                        <div className="text-white font-semibold">{card.brand} ${card.value}</div>
                        <div className="text-gray-400 text-sm">Market Price: ${card.price}</div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-sm font-semibold text-green-400 mb-2">
                        You get: <span className="text-xl">${card.price}</span>
                      </div>
                      <div className="text-xs text-gray-400 mb-2">
                        {card.trend} of face value
                      </div>
                      <button className="btn-sm bg-primary-500 hover:bg-primary-600">
                        Sell Now
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Betting Groups */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="card-lg glass-dark"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-secondary-500 to-accent-500 rounded-2xl flex-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Betting Groups</h3>
                <p className="text-gray-400 text-sm">Join the action</p>
              </div>
            </div>
            
            <div className="space-y-4">
              {bettingGroups.map((group, index) => (
                <motion.div
                  key={group.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all duration-300 cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full animate-pulse ${
                        group.status === 'live' ? 'bg-green-500' : 'bg-yellow-500'
                      }`} />
                      <h4 className="text-white font-semibold">{group.name}</h4>
                      {index === 0 && (
                        <Crown className="w-4 h-4 text-yellow-500" />
                      )}
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      group.status === 'live' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {group.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div>
                      <div className="text-gray-400 text-xs">Members</div>
                      <div className="text-white font-semibold">{group.members.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-gray-400 text-xs">Prize Pool</div>
                      <div className="text-green-400 font-semibold">${group.pot.toLocaleString()}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-gray-400 text-xs">Theme</div>
                      <div className="text-white text-sm">{group.theme}</div>
                    </div>
                    <button className="btn-sm bg-secondary-500 hover:bg-secondary-600">
                      Join ${bettingAmount}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
            
            <div className="mt-6 p-4 bg-gradient-to-r from-primary-500/10 to-accent-500/10 rounded-2xl border border-primary-500/20">
              <div className="flex items-center space-x-2 mb-2">
                <Target className="w-5 h-5 text-primary-400" />
                <span className="text-white font-semibold">Quick Bet</span>
              </div>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="10"
                  max="500"
                  value={bettingAmount}
                  onChange={handleBettingAmountChange}
                  className="flex-1"
                />
                <span className="text-primary-400 font-semibold">${bettingAmount}</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Demo Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="grid-system grid-4 grid-gap-lg"
        >
          <div className="card text-center">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex-center mx-auto mb-4">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-green-400 mb-1">+${(portfolioValue - 1000).toFixed(2)}</div>
            <div className="text-gray-300 text-sm">Demo Profit</div>
          </div>
          
          <div className="card text-center">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex-center mx-auto mb-4">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-white mb-1">{Math.floor(Math.random() * 50 + 10)}</div>
            <div className="text-gray-300 text-sm">Trades Executed</div>
          </div>
          
          <div className="card text-center">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex-center mx-auto mb-4">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-white mb-1">3</div>
            <div className="text-gray-300 text-sm">Groups Joined</div>
          </div>
          
          <div className="card text-center">
            <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl flex-center mx-auto mb-4">
              <Star className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-white mb-1">4.9</div>
            <div className="text-gray-300 text-sm">Success Rate</div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-center mt-12"
        >
          <div className="card-lg glass-dark">
            <h3 className="text-3xl font-bold text-white mb-4">Ready to Start Trading?</h3>
            <p className="text-gray-300 text-lg mb-8 text-spacing-lg">
              This is just a demo. Create your account to access real trading opportunities 
              and join thousands of profitable traders worldwide.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a href="#cta" className="btn-glow btn-lg flex items-center space-x-2">
                <Zap className="w-5 h-5" />
                <span>Start Real Trading</span>
              </a>
              <button className="glass btn-lg flex items-center space-x-2">
                <RefreshCw className="w-5 h-5" />
                <span>Try Demo Again</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
});

export default InteractiveDemo;
