import { useEffect, useState } from 'react';
import { useExperience } from '../../context/ExperienceContext';

export default function CustomCursor() {
  const { reducedMotion } = useExperience();
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    const onMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
      const target = e.target;
      const isInteractive = Boolean(
        target?.closest?.('button, a, input, select, textarea, [role="button"]')
      );
      setHovering(isInteractive);
    };
    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion]);

  if (reducedMotion || !visible) return null;

  return (
    <div
      className="fixed top-0 left-0 pointer-events-none z-[9999] mix-blend-screen"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }}
      aria-hidden="true"
    >
      <div
        className={`-translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-150 ${
          hovering
            ? 'w-9 h-9 border-[#F4A6C1] bg-[#F4A6C1]/10'
            : 'w-5 h-5 border-[#E5E5E5]/50'
        }`}
      />
      <div className="w-1.5 h-1.5 rounded-full bg-[#F4A6C1] -translate-x-1/2 -translate-y-1/2 absolute top-0 left-0" />
    </div>
  );
}
