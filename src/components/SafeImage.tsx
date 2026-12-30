import {useState} from 'react';
import {Image as ImageIcon} from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export function SafeImage({src, alt, fallbackTitle, className = ''}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 bg-masthead-box text-journal-muted dark:bg-dark-masthead-box dark:text-dark-muted px-6 text-center ${className}`}
      >
        <ImageIcon className="w-6 h-6 opacity-70" aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
