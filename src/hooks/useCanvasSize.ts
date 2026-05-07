import { useState, useEffect, useRef } from 'react';

export function useCanvasSize() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 800, height: 600 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setSize({ width: Math.floor(width), height: Math.floor(height) });
    });
    observer.observe(el);

    const { width, height } = el.getBoundingClientRect();
    setSize({ width: Math.floor(width), height: Math.floor(height) });

    return () => observer.disconnect();
  }, []);

  return { containerRef, ...size };
}
