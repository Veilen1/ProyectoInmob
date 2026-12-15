import { useEffect, useState } from 'react';
import { Icons } from '../ui/Icons.jsx';
import { buildImageSrc } from '../../lib/format.js';

export const PropertyImage = ({
  src,
  alt,
  width = 800,
  className = '',
  eager = false,
  sizes,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center bg-paper-2 text-ink-soft/70 ${className}`.trim()}
        role="img"
        aria-label={alt || 'Imagen no disponible'}
      >
        <div className="flex flex-col items-center gap-2">
          <Icons.Home className="h-9 w-9" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">Atelier</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={buildImageSrc(src, width)}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : 'auto'}
      sizes={sizes}
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`.trim()}
    />
  );
};

export default PropertyImage;
