import React, { useState } from 'react';
import { Fish } from 'lucide-react';

interface ResilientImageProps {
  src: string;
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
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 text-teal-100 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Fish className="w-10 h-10 text-teal-400 mb-2 opacity-80" />
        <span className="text-xs font-medium tracking-tight text-slate-200 max-w-[22ch] line-clamp-2">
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
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
