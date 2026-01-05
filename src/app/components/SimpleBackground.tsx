'use client';

import { memo } from 'react';

const SimpleBackground = memo(function SimpleBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      {/* Simple gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"></div>
      
      {/* Simple geometric shapes for visual interest */}
      <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-blue-600/5 rounded-full blur-3xl"></div>
      <div className="absolute top-3/4 right-1/4 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 left-1/3 w-40 h-40 bg-gray-600/10 rounded-full blur-3xl"></div>
    </div>
  );
});

export default SimpleBackground;