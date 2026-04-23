// src/components/ui/avatar.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { User } from 'lucide-react';

interface AvatarProps {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  fallback?: string;
  showInitials?: boolean;
}

const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = 'Avatar',
  size = 'md',
  className = '',
  fallback,
  showInitials = true
}) => {
  const [imgError, setImgError] = useState<boolean>(false);
  const [imgLoaded, setImgLoaded] = useState<boolean>(false);

  const sizeClasses = useMemo(() => ({
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg'
  }), []);

  const iconSizes = useMemo(() => ({
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
    xl: 'w-8 h-8'
  }), []);

  // Reset error state ketika src berubah
  useEffect(() => {
    if (src) {
      setImgError(false);
      setImgLoaded(false);
    }
  }, [src]);

  // Generate initials dari fallback
  const initials = useMemo(() => {
    if (!fallback || !showInitials) return '';
    
    return fallback
      .split(' ')
      .filter(word => word.length > 0)
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .slice(0, 2);
  }, [fallback, showInitials]);

  const handleImageError = () => {
    console.log('Image failed to load:', src);
    setImgError(true);
    setImgLoaded(false);
  };

  const handleImageLoad = () => {
    setImgLoaded(true);
  };

  // Jika tidak ada src atau error, tampilkan fallback
  if (!src || imgError) {
    if (fallback && showInitials && initials) {
      return (
        <div 
          className={`
            ${sizeClasses[size]} 
            rounded-full 
            bg-gradient-to-br from-primary/20 to-secondary/20 
            flex items-center justify-center 
            text-foreground font-medium
            border border-white/10
            ${className}
          `}
          title={alt}
        >
          {initials}
        </div>
      );
    }

    // Tampilkan icon user
    return (
      <div 
        className={`
          ${sizeClasses[size]} 
          rounded-full 
          bg-gradient-to-br from-primary/20 to-secondary/20 
          flex items-center justify-center 
          text-foreground
          border border-white/10
          ${className}
        `}
        title={alt}
      >
        <User className={iconSizes[size]} />
      </div>
    );
  }

  return (
    <div className={`relative ${sizeClasses[size]} ${className}`}>
      {/* Loading skeleton */}
      {!imgLoaded && (
        <div 
          className={`
            absolute inset-0 
            rounded-full 
            bg-gradient-to-br from-primary/10 to-secondary/10 
            animate-pulse
          `}
        />
      )}
      
      {/* Actual image */}
      <img
        src={src}
        alt={alt}
        className={`
          ${sizeClasses[size]} 
          rounded-full 
          object-cover 
          transition-opacity duration-300
          ${imgLoaded ? 'opacity-100' : 'opacity-0'}
        `}
        onError={handleImageError}
        onLoad={handleImageLoad}
        loading="lazy" // Lazy load untuk performa lebih baik
      />
    </div>
  );
};

export default Avatar;