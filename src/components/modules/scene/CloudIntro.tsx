'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export function CloudIntro({
  children,
  scrollVh = 210,
}: {
  children: ReactNode;
  scrollVh?: number;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      root.style.setProperty('--p', String(progress));
      root.style.setProperty('--cloud-shift-left', `${-progress * 65}%`);
      root.style.setProperty('--cloud-shift-right', `${progress * 65}%`);
      root.style.setProperty('--cloud-shift-center', `${progress * 40}%`);
      root.style.setProperty('--cloud-blur', `${progress * 12}px`);
      root.style.setProperty('--cloud-opacity', String(1 - progress));
      root.style.setProperty('--hero-opacity', String(Math.max(0, 1 - progress * 1.25)));
      root.style.setProperty('--hero-y', `${progress * -40}px`);
      root.style.setProperty('--scene-scale', String(1.25 - progress * 0.25));
    };

    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={rootRef} className="cloud-intro" style={{ height: `${scrollVh}svh` }}>
      {children}
    </div>
  );
}
