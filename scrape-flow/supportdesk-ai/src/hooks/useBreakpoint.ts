"use client";

import { useState, useEffect } from 'react';

export function useBreakpoint() {
  const [width, setWidth] = useState(1280);

  useEffect(() => {
    setWidth(window.innerWidth);

    let timeoutId: ReturnType<typeof setTimeout>;
    
    const handler = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setWidth(window.innerWidth);
      }, 50);
    };

    window.addEventListener('resize', handler);
    return () => {
      window.removeEventListener('resize', handler);
      clearTimeout(timeoutId);
    };
  }, []);

  return {
    isMobile: width < 768,
    isTablet: width >= 768 && width < 1024,
    isDesktop: width >= 1024,
    isWide: width >= 1280,
    width,
  };
}
