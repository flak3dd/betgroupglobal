'use client';

import { motion } from 'framer-motion';
import { 
  Star, 
  Quote,
  ChevronLeft,
  ChevronRight,
  Users,
  TrendingUp,
  Shield,
  Heart,
  CheckCircle,
  Award,
  MessageCircle,
  ThumbsUp,
  MapPin,
  Briefcase,
  Timer,
  Zap
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function TestimonialsSection() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  const testimonials = [
    {
      id: 1,
      name: 'Sarah Johnson',
      role: 'Small Business Owner',
      location: 'New York, USA',
      avatar: '👩‍💼',
      rating: 5,
      quote: "BetGroupGlobal revolutionized how I handle gift cards for my business. The trading platform is intuitive, secure, and the rates are consistently competitive. I've processed over $50,000 in trades without any issues.",
      highlight: 'Processed $50,000+ in trades',
      category: 'Business',
      verified: true,
      joinedDate: '2023',
      stats: { trades: 150, rating: 4.9, saved: '$2,500' }
    },
    {
      id: 2,
      name: 'Michael Chen',
      role: 'Cryptocurrency Trader',
      location: 'Singapore',
      avatar: '👨‍💻',
      rating: 5,
      quote: "As someone who deals with multiple currencies daily, BetGroupGlobal's conversion rates and speed are unmatched. The betting groups feature adds an exciting social element to trading that I absolutely love.",
      highlight: 'Lightning-fast transactions',
      category: 'Trading',
      verified: true,
      joinedDate: '2022',
      stats: { trades: 450, rating: 5.0, saved: '$8,200' }
    },
    {
      id: 3,
      name: 'Emma Rodriguez',
      role: 'College Student',
      location: 'Madrid, Spain',
      avatar: '👩‍🎓',
      rating: 5,
      quote: "Being a student, every dollar counts. BetGroupGlobal helped me turn unused gift cards into cash for my tuition. The mobile app is perfect for quick trades between classes, and the customer support is amazing.",
      highlight: 'Funded college tuition',
      category: 'Student',
      verified: true,
      joinedDate: '2023',
      stats: { trades: 85, rating: 4.8, saved: '$1,200' }
    },
    {
      id: 4,
      name: 'James Wilson',
      role: 'E-commerce Entrepreneur',
      location: 'London, UK',
      avatar: '👨‍💼',
      rating: 5,
      quote: "The group betting feature is genius! I've made consistent profits while learning from experienced traders. The platform's analytics help me make informed decisions, and the community is incredibly supportive.",
      highlight: 'Consistent profitable trading',
      category: 'Entrepreneur',
      verified: true,
      joinedDate: '2022',
      stats: { trades: 320, rating: 4.9, saved: '$5,800' }
    },
    {
      id: 5,
      name: 'Lisa Park',
      role: 'Retail Manager',
      location: 'Seoul, South Korea',
      avatar: '👩‍💼',
      rating: 5,
      quote: "Managing gift card inventory for our retail chain was a nightmare until we found BetGroupGlobal. The bulk trading features and API integration streamlined our entire process. Highly recommend for businesses!",
      highlight: 'Streamlined business operations',
      category: 'Business',
      verified: true,
      joinedDate: '2023',
      stats: { trades: 680, rating: 5.0, saved: '$15,500' }
    }
  ];

  const successStories = [
    {
      title: 'From Student to Entrepreneur',
      user: 'Alex Thompson',
      story: 'Started with $500 in gift cards, now running a successful trading portfolio worth $25,000',
      growth: '5000%',
      timeframe: '18 months',
      category: 'Growth'
    },
    {
      title: 'Business Transformation',
      user: 'Maria Santos',
      story: 'Reduced gift card processing costs by 60% and increased efficiency by 300% for her restaurant chain',
      growth: '60%',
      timeframe: '6 months',
      category: 'Business'
    },
    {
      title: 'Investment Success',
      user: 'David Kim',
      story: 'Generated passive income of $2,000/month through strategic betting group participation',
      growth: '$2,000/mo',
      timeframe: '12 months',
      category: 'Investment'
    }
  ];

  const platformBenefits = [
    {
      icon: Shield,
      title: 'Security First',
      description: '256-bit encryption and multi-factor authentication',
      userFeedback: '"Never felt more secure trading online" - Robert M.'
    },
    {
      icon: Zap,
      title: 'Lightning Speed',
      description: 'Average trade completion in under 30 seconds',
      userFeedback: '"Fastest platform I\'ve ever used" - Jennifer L.'
    },
    {
      icon: Users,
      title: 'Community Driven',
      description: 'Join betting groups with like-minded traders',
      userFeedback: '"Made friends and profits" - Carlos R.'
    },
    {
      icon: Award,
      title: 'Best Rates',
      description: 'Consistently competitive exchange rates',
      userFeedback: '"Always getting the best deals" - Priya S.'
    }
  ];

  const reviews = [
    { platform: 'Trustpilot', rating: 4.8, reviews: '12,500+', badge: 'Excellent' },
    { platform: 'Google Reviews', rating: 4.9, reviews: '8,300+', badge: 'Outstanding' },
    { platform: 'App Store', rating: 4.7, reviews: '15,600+', badge: 'Top Rated' },
    { platform: 'Play Store', rating: 4.8, reviews: '22,100+', badge: 'Editor\'s Choice' }
  ];

  useEffect(() => {
    if (!autoPlay) return;
    
    const timer = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [autoPlay, testimonials.length]);

  const nextTestimonial = () => {
    setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    setAutoPlay(false);
  };

  const prevTestimonial = () => {
    setActiveTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    setAutoPlay(false);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-5 h-5 ${
          i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-400'
        }`}
      />
    ));
  };

  return (
    <section id="testimonials" className="section relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 via-transparent to-accent-500/5" />
      <div className="absolute top-1/4 left-1/6 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/3 right-1/6 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl animate-pulse delay-2000" />
      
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
            Success Stories
          </h2>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto text-spacing-lg">
            Discover how thousands of users are transforming their financial futures with 
            BetGroupGlobal. Real stories from real people achieving remarkable results.
          </p>
        </motion.div>

        {/* Review Scores */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="grid-system grid-4 grid-gap-lg mb-20"
        >
          {reviews.map((review, index) => (
            <motion.div
              key={review.platform}
              whileHover={{ scale: 1.05, y: -5 }}
              className="card text-center group"
            >
              <div className="text-3xl font-bold text-white mb-2 flex items-center justify-center space-x-2">
                <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                <span>{review.rating}</span>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{review.platform}</h3>
              <p className="text-gray-400 text-sm mb-3">{review.reviews} reviews</p>
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full inline-block">
                {review.badge}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Featured Testimonial Carousel */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="card-lg glass-dark mb-20 relative overflow-hidden"
        >
          <div className="absolute top-6 left-6 text-6xl text-primary-500/20">
            <Quote className="w-16 h-16" />
          </div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-accent-500 rounded-2xl flex-center">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white">Featured Stories</h3>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={prevTestimonial}
                  className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex-center transition-colors duration-300"
                >
                  <ChevronLeft className="w-5 h-5 text-white" />
                </button>
                <button
                  onClick={nextTestimonial}
                  className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex-center transition-colors duration-300"
                >
                  <ChevronRight className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-12 items-center">
              {/* User Info */}
              <div className="text-center md:text-left">
                <div className="text-8xl mb-6">{testimonials[activeTestimonial].avatar}</div>
                <div className="flex items-center justify-center md:justify-start space-x-2 mb-4">
                  <div className="flex space-x-1">
                    {renderStars(testimonials[activeTestimonial].rating)}
                  </div>
                  {testimonials[activeTestimonial].verified && (
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  )}
                </div>
                
                <h4 className="text-2xl font-bold text-white mb-2">
                  {testimonials[activeTestimonial].name}
                </h4>
                <p className="text-primary-400 font-medium mb-2">
                  {testimonials[activeTestimonial].role}
                </p>
                <div className="flex items-center justify-center md:justify-start space-x-2 text-gray-400 text-sm mb-6">
                  <MapPin className="w-4 h-4" />
                  <span>{testimonials[activeTestimonial].location}</span>
                  <span>•</span>
                  <span>Joined {testimonials[activeTestimonial].joinedDate}</span>
                </div>
                
                {/* User Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{testimonials[activeTestimonial].stats.trades}</div>
                    <div className="text-gray-400 text-xs">Trades</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{testimonials[activeTestimonial].stats.rating}</div>
                    <div className="text-gray-400 text-xs">Rating</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{testimonials[activeTestimonial].stats.saved}</div>
                    <div className="text-gray-400 text-xs">Saved</div>
                  </div>
                </div>
              </div>
              
              {/* Testimonial Content */}
              <div>
                <div className="bg-gradient-to-r from-primary-500 to-accent-500 text-white text-sm font-semibold px-4 py-2 rounded-full inline-block mb-6">
                  {testimonials[activeTestimonial].highlight}
                </div>
                
                <blockquote className="text-lg md:text-xl text-gray-300 leading-relaxed text-spacing-lg">
                  &ldquo;{testimonials[activeTestimonial].quote}&rdquo;
                </blockquote>
                
                <div className="mt-8">
                  <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                    <div className="flex items-center space-x-3 mb-3">
                      <Briefcase className="w-5 h-5 text-primary-400" />
                      <span className="text-white font-semibold">Category: {testimonials[activeTestimonial].category}</span>
                    </div>
                    <div className="text-gray-400 text-sm">
                      Verified user since {testimonials[activeTestimonial].joinedDate}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Testimonial Indicators */}
            <div className="flex items-center justify-center space-x-2 mt-12">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setActiveTestimonial(index);
                    setAutoPlay(false);
                  }}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === activeTestimonial
                      ? 'bg-primary-500 w-8'
                      : 'bg-gray-600 hover:bg-gray-500'
                  }`}
                />
              ))}
            </div>
          </div>
        </motion.div>

        {/* Success Highlights */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mb-20"
        >
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-white mb-4">Remarkable Achievements</h3>
            <p className="text-gray-300 text-lg text-spacing-lg">Inspiring success stories from our community</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {successStories.map((story, index) => (
              <motion.div
                key={story.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                whileHover={{ scale: 1.03, y: -10 }}
                className="card group relative overflow-hidden"
              >
                <div className="absolute top-4 right-4">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                    {story.category}
                  </div>
                </div>
                
                <div className="text-4xl font-bold text-primary-400 mb-4">{story.growth}</div>
                <h4 className="text-xl font-bold text-white mb-3">{story.title}</h4>
                <p className="text-gray-300 text-sm mb-4 text-spacing-lg">{story.story}</p>
                
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <div className="text-gray-400 text-xs">
                    <span className="font-semibold text-white">{story.user}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-gray-400 text-xs">
                    <Timer className="w-4 h-4" />
                    <span>{story.timeframe}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Platform Benefits */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="grid md:grid-cols-2 gap-8"
        >
          {platformBenefits.map((benefit, index) => (
            <motion.div
              key={benefit.title}
              whileHover={{ scale: 1.02, x: 5 }}
              className="card group"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-accent-500 rounded-2xl flex-center flex-shrink-0 group-hover:animate-pulse">
                  <benefit.icon className="w-6 h-6 text-white" />
                </div>
                
                <div className="flex-1">
                  <h4 className="text-lg font-bold text-white mb-2">{benefit.title}</h4>
                  <p className="text-gray-300 text-sm mb-4 text-spacing-lg">{benefit.description}</p>
                  
                  <div className="bg-white/5 rounded-lg p-3 border-l-4 border-primary-500">
                    <div className="flex items-center space-x-2 mb-2">
                      <ThumbsUp className="w-4 h-4 text-green-400" />
                      <span className="text-green-400 text-xs font-semibold">User Feedback</span>
                    </div>
                    <p className="text-gray-300 text-xs italic">{benefit.userFeedback}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
