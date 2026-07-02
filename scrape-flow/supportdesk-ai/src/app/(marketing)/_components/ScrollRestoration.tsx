'use client';
import { useEffect } from 'react';

export function ScrollRestoration() {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }

    const scrollToTop = () => window.scrollTo(0, 0);

    // Scroll immediately
    scrollToTop();

    // Re-scroll after paint to catch layout shifts from images/fonts/animations
    const raf = requestAnimationFrame(scrollToTop);

    // Re-scroll after full page load
    window.addEventListener('load', scrollToTop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('load', scrollToTop);
    };
  }, []);

  return null;
}
