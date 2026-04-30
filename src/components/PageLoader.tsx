import { useState, useEffect } from 'react';

interface PageLoaderProps {
  isLoading: boolean;
  minDuration?: number;
}

/**
 * Full-page loading screen with Amalê branding
 * Shows a subtle animation while the page loads
 */
export const PageLoader = ({ isLoading, minDuration = 300 }: PageLoaderProps) => {
  const [showLoader, setShowLoader] = useState(isLoading);
  const [isExiting, setIsExiting] = useState(false);
  
  useEffect(() => {
    if (isLoading) {
      setShowLoader(true);
      setIsExiting(false);
    } else {
      // Minimum duration to prevent flash
      const exitTimer = setTimeout(() => {
        setIsExiting(true);
        // Remove from DOM after exit animation
        setTimeout(() => setShowLoader(false), 300);
      }, minDuration);
      
      return () => clearTimeout(exitTimer);
    }
  }, [isLoading, minDuration]);
  
  if (!showLoader) return null;
  
  return (
    <div 
      className={`fixed inset-0 z-[9999] bg-background flex items-center justify-center transition-opacity duration-300 ${
        isExiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-6">
        {/* Logo with pulse animation */}
        <span className="text-2xl font-serif font-medium animate-pulse">CASA & CIA</span>
        
        {/* Loading bar */}
        <div className="w-32 h-0.5 bg-muted overflow-hidden rounded-full">
          <div className="h-full bg-foreground animate-loading-bar rounded-full" />
        </div>
      </div>
    </div>
  );
};

/**
 * Inline skeleton loader for images
 * Use this instead of showing blank spaces
 */
export const ImageLoader = ({ className = '' }: { className?: string }) => (
  <div className={`bg-gradient-to-r from-muted via-muted/50 to-muted animate-pulse ${className}`} />
);
