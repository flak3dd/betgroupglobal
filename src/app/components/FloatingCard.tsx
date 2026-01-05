'use client';

import { motion } from 'framer-motion';
import { memo } from 'react';

interface FloatingCardProps {
  id: number;
  brand: string;
  value: string;
  color: string;
  delay: number;
  x: number;
  rotate: number;
  isClient: boolean;
}

const FloatingCard = memo(function FloatingCard({
  id,
  brand,
  value,
  color,
  delay,
  x,
  rotate,
  isClient
}: FloatingCardProps) {
  // Use deterministic values for consistent SSR/hydration
  const initialX = isClient && typeof window !== 'undefined' 
    ? x + (Math.sin(id * 2) * 200) + Math.random() * 100
    : x;
  const initialY = isClient && typeof window !== 'undefined'
    ? window.innerHeight + 100
    : 800;
  const animateRotate = isClient
    ? rotate + 360 + (Math.sin(id) * 30)
    : rotate + 360;
  
  return (
    <motion.div
      initial={{ 
        x: initialX, 
        y: initialY,
        rotate: rotate,
        opacity: 0 
      }}
      animate={{ 
        y: -100,
        rotate: animateRotate,
        opacity: [0, 0.6, 0.8, 0.6, 0]
      }}
      transition={{ 
        duration: 15,
        delay: delay,
        repeat: Infinity,
        ease: "linear"
      }}
      className={`absolute w-20 h-12 bg-gradient-to-r ${color} rounded-xl shadow-lg backdrop-blur-sm border border-white/20`}
    >
      <div className="p-2 h-full flex flex-col justify-between text-white text-xs">
        <span className="font-bold">{brand}</span>
        <span className="font-semibold">{value}</span>
      </div>
    </motion.div>
  );
});

export default FloatingCard;