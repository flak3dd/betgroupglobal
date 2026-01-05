'use client';

import HeroSection from './components/HeroSection';
import FeaturesSection from './components/FeaturesSection';
import SimpleDemo from './components/SimpleDemo';
import CTASection from './components/CTASection';
import FooterSection from './components/FooterSection';
import SimpleBackground from './components/SimpleBackground';

export default function Home() {
  return (
    <div className="relative min-h-screen">
      {/* Simple background */}
      <SimpleBackground />
      
      {/* Main content */}
      <div className="relative z-10">
        <HeroSection />
        <FeaturesSection />
        <SimpleDemo />
        <CTASection />
        <FooterSection />
      </div>
    </div>
  );
}
