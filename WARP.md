# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is the **Bet Group Global** website - a Next.js-based landing page for a revolutionary gift card gaming platform. The site showcases the transformation of static gift cards into dynamic, social gaming instruments with modern web technologies and advanced animations.

## Development Commands

### Core Development
```bash
# Start development server with Turbopack
npm run dev

# Build production version with Turbopack
npm run build

# Start production server
npm start

# Run ESLint
npm run lint
```

### Testing & Quality
```bash
# TypeScript type checking
npx tsc --noEmit

# Format code (if prettier is configured)
npx prettier --write .
```

### Package Management
```bash
# Install dependencies
npm install

# Update dependencies
npm update

# Add new dependency
npm install <package-name>
```

## Architecture Overview

### Tech Stack
- **Framework**: Next.js 15.5.4 with App Router
- **Build Tool**: Turbopack (--turbopack flag enabled)
- **Styling**: Tailwind CSS v4 with custom design system
- **Animations**: Framer Motion for complex animations and transitions
- **UI Components**: Headless UI, Heroicons, Lucide React
- **Language**: TypeScript with strict configuration

### Project Structure
```
src/app/
├── components/           # Reusable UI components
│   ├── HeroSection.tsx      # Main landing hero with floating cards
│   ├── Navigation.tsx       # Floating glass navigation bar
│   ├── ParticleBackground.tsx # Particle animation system
│   ├── FeaturesSection.tsx   # Platform features showcase
│   ├── PlatformShowcase.tsx  # Interactive platform demo
│   ├── InteractiveDemo.tsx   # Gift card interaction demo
│   ├── StatsSection.tsx      # Animated statistics display
│   ├── TestimonialsSection.tsx # User testimonials
│   ├── CTASection.tsx        # Call-to-action section
│   └── FooterSection.tsx     # Site footer
├── globals.css          # Global styles and design system
├── layout.tsx           # Root layout with metadata
└── page.tsx             # Main page composition
```

### Design System & Styling

**Custom Brand Colors:**
- Primary: Orange gradient (#ed6b2b family)  
- Secondary: Blue gradient (#0ea5e9 family)
- Accent: Purple gradient (#d946ef family)
- Dark theme with glass morphism effects

**Key CSS Classes:**
- `.glass` / `.glass-dark` - Glassmorphism containers
- `.btn-glow` - Animated gradient buttons with hover effects
- `.card-3d` - 3D transform cards
- `.gradient-text` - Animated gradient text
- `.glitch` - Glitch text effects
- `.floating` - Floating animations

**Custom Animations:**
- `float` - Vertical floating motion (6s cycle)
- `glow` - Pulsing glow effects
- `gradient` - Moving gradient backgrounds
- `shimmer` - Shimmer loading effects
- `particle-float` - Particle system animations

### Component Architecture

**Page Composition Pattern:**
- Each section is a self-contained component
- Framer Motion animations with staggered reveals
- Responsive design with mobile-first approach
- Glass morphism UI with particle backgrounds

**Animation Strategy:**
- `initial`, `animate`, `transition` pattern for page entry
- `whileHover` and `whileTap` for interactions
- Staggered animations using delay offsets
- Complex floating card animations in HeroSection

**State Management:**
- Component-level state with React hooks
- Navigation scroll state tracking
- Mobile menu toggle states

## Development Guidelines

### Component Development
- Use TypeScript with strict type checking
- Implement responsive design using Tailwind breakpoints
- Apply consistent animation patterns with Framer Motion
- Follow glass morphism design language
- Utilize custom color scheme and gradient system

### Styling Conventions
- Use Tailwind utility classes primarily
- Custom CSS in globals.css for complex animations
- Glass morphism effects for containers
- Gradient backgrounds and text effects
- 3D transforms for interactive elements

### Animation Guidelines
- Use Framer Motion for all complex animations
- Implement staggered reveals for list items
- Add hover states with scale and glow effects
- Maintain 60fps performance with GPU-accelerated transforms
- Use `transform3d` for hardware acceleration

### Performance Considerations
- Turbopack enabled for faster development builds
- Inter font with display=swap for optimal loading
- Lazy loading for non-critical animations
- CSS transforms for smooth 60fps animations
- Optimized particle system with requestAnimationFrame

### Code Organization
- Keep components focused and single-responsibility
- Extract reusable animation variants
- Use TypeScript interfaces for component props
- Maintain consistent naming conventions
- Organize imports: React, libraries, local components, utilities

## Deployment

The project is configured for Vercel deployment with:
- Next.js app automatically detected
- Static optimization enabled
- Turbopack build optimization
- Environment variables support via vercel.json

### Build Optimization
- Turbopack for faster builds (development and production)
- Next.js 15 with automatic optimizations
- Tailwind CSS purging for minimal CSS bundle
- TypeScript compilation with strict mode