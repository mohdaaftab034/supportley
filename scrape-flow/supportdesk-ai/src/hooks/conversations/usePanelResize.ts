"use client";

import { useCallback, useState } from 'react';

export interface PanelLayout {
  left: number;
  center: number;
  right: number;
}
 
const STORAGE_KEY = 'panel-layout';
const DEFAULT_LAYOUTS: Record<string, PanelLayout> = {
  conversations: { left: 32, center: 36, right: 32 },
};

export function usePanelResize(key: string) {
  const storageKey = `${STORAGE_KEY}-${key}`;

  const [layout, setLayout] = useState<PanelLayout>(() => {
    if (typeof window === 'undefined') return DEFAULT_LAYOUTS[key];
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : DEFAULT_LAYOUTS[key];
    } catch {
      return DEFAULT_LAYOUTS[key];
    }
  });

  const saveLayout = useCallback((sizes: number[]) => {
    setLayout(prev => {
      let rightSize = sizes.length > 2 ? sizes[2] : prev.right;
      if (!rightSize || rightSize < 10) {
        rightSize = DEFAULT_LAYOUTS[key].right;
      }
      const newLayout = {
        left: sizes[0],
        center: sizes[1],
        right: rightSize,
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem(storageKey, JSON.stringify(newLayout));
      }
      return newLayout;
    });
  }, [key, storageKey]);

  const resetLayout = useCallback(() => {
    const defaults = DEFAULT_LAYOUTS[key];
    setLayout(defaults);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(storageKey);
    }
  }, [key, storageKey]);

  return { layout, saveLayout, resetLayout };
}
