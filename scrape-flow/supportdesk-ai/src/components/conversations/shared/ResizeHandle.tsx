"use client";

import { useState } from 'react';
import { cn } from '@/lib/utils';

import { Separator } from "react-resizable-panels";

interface ResizeHandleProps {
  orientation: 'vertical' | 'horizontal';
  className?: string;
  id?: string;
}

export function ResizeHandle({ orientation, className, id }: ResizeHandleProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Separator
      id={id}
      className={cn(
        'resize-handle group relative flex items-center justify-center transition-colors duration-150',
        orientation === 'vertical'
          ? 'w-[5px] h-full cursor-col-resize'
          : 'h-[5px] w-full cursor-row-resize',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseDown={() => setIsDragging(true)}
      onMouseUp={() => setIsDragging(false)}
    >
      {/* Invisible larger hit area for easier grabbing */}
      <div
        className={cn(
          'absolute z-10',
          orientation === 'vertical'
            ? 'inset-y-0 -inset-x-2 cursor-col-resize'
            : 'inset-x-0 -inset-y-2 cursor-row-resize'
        )}
      />

      {/* Visual indicator line */}
      <div
        className={cn(
          'transition-all duration-150 rounded-full',
          orientation === 'vertical'
            ? 'w-[1px] h-full'
            : 'h-[1px] w-full',
          isHovered || isDragging
            ? 'bg-indigo-500 opacity-100 shadow-[0_0_6px_rgba(99,102,241,0.5)]'
            : 'bg-border opacity-40 group-hover:opacity-100'
        )}
      />

      {/* Center grip dots */}
      <div
        className={cn(
          'absolute flex gap-[3px] transition-opacity duration-150',
          orientation === 'vertical' ? 'flex-col' : 'flex-row',
          isHovered || isDragging ? 'opacity-100' : 'opacity-0'
        )}
      >
        {[0, 1, 2, 3].map(i => (
          <div
            key={i}
            className="w-[3px] h-[3px] rounded-full bg-indigo-400"
          />
        ))}
      </div>
    </Separator>
  );
}
