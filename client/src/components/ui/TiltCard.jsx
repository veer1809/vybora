import { useRef, useState } from 'react';
import { useExperience } from '../../context/ExperienceContext';

export default function TiltCard({ children, className = '', onClick, intensity = 8 }) {
  const cardRef = useRef(null);
  const { reducedMotion } = useExperience();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMouseMove = (e) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * intensity;
    const ry = (px - 0.5) * intensity;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 160ms ease-out',
      }}
      className={`vybora-surface rounded-2xl relative overflow-hidden ${className}`}
    >
      {!reducedMotion && (
        <div
          className="pointer-events-none absolute inset-0 opacity-25 transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(244, 166, 193, 0.14), transparent 55%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
