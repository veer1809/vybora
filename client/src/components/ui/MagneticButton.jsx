import { useRef, useState } from 'react';
import { useExperience } from '../../context/ExperienceContext';
import { soundEngine } from '../../utils/soundEngine';

export default function MagneticButton({
  children,
  variant = 'primary',
  className = '',
  onClick,
  type = 'button',
  disabled = false,
  ...props
}) {
  const btnRef = useRef(null);
  const { reducedMotion } = useExperience();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (reducedMotion || disabled || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
    setOffset({ x, y });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const baseStyle =
    variant === 'primary'
      ? 'btn-vybora-primary'
      : variant === 'secondary'
      ? 'btn-vybora-secondary'
      : 'text-[#E5E5E5] hover:text-[#F4A6C1]';

  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={() => soundEngine.playHover()}
      onClick={(e) => {
        soundEngine.playClick();
        if (onClick) onClick(e);
      }}
      style={{
        transform: reducedMotion ? undefined : `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold tracking-wide cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${baseStyle} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
