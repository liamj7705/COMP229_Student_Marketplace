import React, { useState } from 'react';
import { Package } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-primary/10 via-surface-container to-verified-teal/15 flex flex-col items-center justify-center p-4 text-center select-none"
      >
        <div className="w-10 h-10 rounded-xl bg-surface-container-lowest/90 text-primary flex items-center justify-center shadow-sm mb-2">
          <Package className="w-5 h-5" />
        </div>
        <span className="text-xs font-semibold text-primary/80 line-clamp-2 max-w-[180px]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setHasError(true)}
    />
  );
};
