// src/hooks/useAvatar.ts
import { useState, useEffect } from 'react';

export const useAvatar = (src?: string) => {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    if (src) {
      setImgError(false);
      setImgLoaded(false);
    }
  }, [src]);

  const handleImageError = () => {
    setImgError(true);
    setImgLoaded(false);
  };

  const handleImageLoad = () => {
    setImgLoaded(true);
  };

  return {
    imgError,
    imgLoaded,
    handleImageError,
    handleImageLoad
  };
};