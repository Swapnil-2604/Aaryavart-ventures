import React from 'react';
import logoAvif from '../assets/logo-mark.avif';
import logoPng from '../assets/logo-mark.png';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Renders the original Aaryavart Ventures AV logo mark (logo-mark.avif)
 * via content-hashed Vite imports with aspect ratio preserved and zero filters.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ size = 26, className = '' }) => (
  <picture
    className={`brand-mark-wrap ${className}`.trim()}
    style={{ width: size, height: size }}
    aria-hidden="true"
  >
    <source srcSet={logoAvif} type="image/avif" />
    <img
      src={logoPng}
      alt=""
      width={size}
      height={size}
      className="brand-mark"
      decoding="async"
    />
  </picture>
);
