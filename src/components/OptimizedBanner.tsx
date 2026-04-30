import { useState, useEffect, useRef } from 'react';

interface OptimizedBannerProps {
  src: string;
  alt: string;
  aspectRatio?: string;
  priority?: boolean;
  placeholderColor?: string;
  className?: string;
  onClick?: () => void;
}

/**
 * Optimized banner component with:
 * - Placeholder gradient while loading
 * - Smooth fade-in transition
 * - Priority loading support
 * - Intersection Observer for lazy loading
 */
export const OptimizedBanner = ({
  src,
  alt,
  aspectRatio = 'aspect-[16/9]',
  priority = false,
  placeholderColor = 'from-rose-50 to-amber-50',
  className = '',
  onClick,
}: OptimizedBannerProps) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(priority);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Intersection Observer for lazy loading (non-priority images)
  useEffect(() => {
    if (priority) return;
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    
    return () => observer.disconnect();
  }, [priority]);
  
  // Check if image is already cached
  useEffect(() => {
    if (!isInView) return;
    
    const img = new Image();
    img.src = src;
    
    if (img.complete) {
      setIsLoaded(true);
    }
  }, [src, isInView]);
  
  const handleLoad = () => {
    setIsLoaded(true);
  };
  
  return (
    <div 
      ref={containerRef}
      className={`relative overflow-hidden ${aspectRatio} ${className}`}
      onClick={onClick}
    >
      {/* Placeholder gradient */}
      <div 
        className={`absolute inset-0 bg-gradient-to-r ${placeholderColor} transition-opacity duration-500 ${
          isLoaded ? 'opacity-0' : 'opacity-100'
        }`}
      />
      
      {/* Actual image */}
      {isInView && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          onLoad={handleLoad}
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          fetchPriority={priority ? 'high' : 'auto'}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
        />
      )}
    </div>
  );
};
