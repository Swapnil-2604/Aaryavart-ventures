import React from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Renders the original Aaryavart Ventures AV logo mark (logo-mark.avif)
 * with aspect ratio preserved and zero filters or color modifications.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ size = 26, className = '' }) => (
  <picture
    className={`brand-mark-wrap ${className}`.trim()}
    style={{ width: size, height: size }}
    aria-hidden="true"
  >
    <source srcSet="/logo-mark.avif" type="image/avif" />
    <img
      src="/logo-mark.png"
      alt=""
      width={size}
      height={size}
      className="brand-mark"
      decoding="async"
    />
  </picture>
);
