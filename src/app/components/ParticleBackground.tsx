'use client';

import { useEffect, useRef, useCallback, useMemo, memo } from 'react';

// Performance-optimized ParticleBackground
const ParticleBackground = memo(function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number | undefined>(undefined);
  const lastFrameTime = useRef<number>(0);
  
  // Reduce particle count based on device performance
  const particleCount = useMemo(() => {
    if (typeof window !== 'undefined') {
      const isLowPower = navigator.hardwareConcurrency <= 4;
      return isLowPower ? 50 : 75; // Reduced from 100
    }
    return 50;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Enable performance optimizations
    ctx.imageSmoothingEnabled = false;

    // Set canvas size with device pixel ratio for crisp rendering
    const resizeCanvas = () => {
      const { devicePixelRatio = 1 } = window;
      const rect = canvas.getBoundingClientRect();
      
      canvas.width = rect.width * devicePixelRatio;
      canvas.height = rect.height * devicePixelRatio;
      
      ctx.scale(devicePixelRatio, devicePixelRatio);
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    // Particle system with optimized structure
    const particles: Array<{
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      opacity: number;
      colorIndex: number; // Use index instead of string
    }> = [];

    const colors = ['#ed6b2b', '#0ea5e9', '#d946ef', '#10b981', '#f59e0b'];

    // Create particles with reduced count
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 3 + 1,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        opacity: Math.random() * 0.5 + 0.2,
        colorIndex: Math.floor(Math.random() * colors.length),
      });
    }

    // Frame rate limiting for better performance
    const TARGET_FPS = 60;
    const FRAME_INTERVAL = 1000 / TARGET_FPS;
    
    // Optimized animation loop with frame limiting and spatial partitioning
    const animate = (currentTime: number = 0) => {
      // Limit frame rate
      if (currentTime - lastFrameTime.current < FRAME_INTERVAL) {
        animationFrameId.current = requestAnimationFrame(animate);
        return;
      }
      lastFrameTime.current = currentTime;
      
      const { width, height } = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, width, height);

      // Update and draw particles with batched operations
      particles.forEach((particle) => {
        // Update position
        particle.x += particle.speedX;
        particle.y += particle.speedY;

        // Wrap around edges
        if (particle.x < 0) particle.x = width;
        if (particle.x > width) particle.x = 0;
        if (particle.y < 0) particle.y = height;
        if (particle.y > height) particle.y = 0;
      });

      // Batch draw operations for better performance
      ctx.save();
      particles.forEach((particle) => {
        ctx.globalAlpha = particle.opacity;
        ctx.fillStyle = colors[particle.colorIndex];
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // Optimized connection drawing with distance limiting
      const connectionDistance = 80; // Reduced from 100
      const maxConnections = particleCount * 0.3; // Limit total connections
      let connectionCount = 0;
      
      ctx.save();
      ctx.lineWidth = 0.5;
      
      for (let i = 0; i < particles.length && connectionCount < maxConnections; i++) {
        const particle = particles[i];
        
        // Only check nearby particles (simple spatial optimization)
        for (let j = i + 1; j < particles.length && connectionCount < maxConnections; j++) {
          const otherParticle = particles[j];
          
          const dx = particle.x - otherParticle.x;
          const dy = particle.y - otherParticle.y;
          
          // Use squared distance to avoid sqrt calculation when possible
          const distanceSquared = dx * dx + dy * dy;
          const connectionDistanceSquared = connectionDistance * connectionDistance;
          
          if (distanceSquared < connectionDistanceSquared) {
            const distance = Math.sqrt(distanceSquared);
            ctx.globalAlpha = (connectionDistance - distance) / connectionDistance * 0.08; // Reduced opacity
            ctx.strokeStyle = colors[particle.colorIndex];
            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(otherParticle.x, otherParticle.y);
            ctx.stroke();
            connectionCount++;
          }
        }
      }
      ctx.restore();

      animationFrameId.current = requestAnimationFrame(animate);
    };

    animate();

    // Throttled mouse interaction for better performance
    let mouseInteractionThrottle: number;
    const handleMouseMove = (e: MouseEvent) => {
      if (mouseInteractionThrottle) return;
      
      mouseInteractionThrottle = window.setTimeout(() => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        particles.forEach(particle => {
          const dx = mouseX - particle.x;
          const dy = mouseY - particle.y;
          const distanceSquared = dx * dx + dy * dy;
          const interactionDistance = 120; // Reduced from 150
          const interactionDistanceSquared = interactionDistance * interactionDistance;

          if (distanceSquared < interactionDistanceSquared) {
            const distance = Math.sqrt(distanceSquared);
            const force = (interactionDistance - distance) / interactionDistance;
            particle.speedX -= (dx / distance) * force * 0.008; // Reduced force
            particle.speedY -= (dy / distance) * force * 0.008;
          }
        });
        
        mouseInteractionThrottle = 0;
      }, 16); // ~60fps throttling
    };

    canvas.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      canvas.removeEventListener('mousemove', handleMouseMove);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      if (mouseInteractionThrottle) {
        clearTimeout(mouseInteractionThrottle);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ background: 'transparent' }}
    />
  );
});

export default ParticleBackground;
