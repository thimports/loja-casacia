import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Critical images by page
const PRELOAD_CONFIG: Record<string, string[]> = {
  '/colecao': [
    '/src/assets/banners/natal-farm-rio-banner.png',
    '/src/assets/logo.svg',
  ],
  '/': [
    '/src/assets/logo.svg',
    // Home banner is loaded via HeroBanner component
  ],
  '/checkout': [
    '/src/assets/logo.svg',
    '/src/assets/checkout-bird.png',
  ],
};

// Images that should be preloaded after initial page load
const DEFERRED_PRELOAD: Record<string, string[]> = {
  '/colecao': [
    // Related products will be lazy loaded
  ],
  '/': [
    '/src/assets/banners/natal-farm-rio-banner.png', // Preload collection banner if user might navigate there
  ],
};

/**
 * Preloads an image and returns a promise
 */
const preloadImage = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => reject();
    img.src = src;
  });
};

/**
 * Creates a link preload element
 */
const createPreloadLink = (href: string, as: string = 'image'): HTMLLinkElement => {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = as;
  link.href = href;
  if (as === 'image') {
    link.setAttribute('fetchpriority', 'high');
  }
  return link;
};

/**
 * Smart preload hook that loads only essential images based on current page
 */
export const useSmartPreload = () => {
  const location = useLocation();
  
  useEffect(() => {
    const currentPath = location.pathname;
    
    // Determine which preload config to use
    let preloadImages: string[] = [];
    let deferredImages: string[] = [];
    
    // Match exact path or check if it's a product page
    if (PRELOAD_CONFIG[currentPath]) {
      preloadImages = PRELOAD_CONFIG[currentPath];
      deferredImages = DEFERRED_PRELOAD[currentPath] || [];
    } else if (currentPath.startsWith('/produto/')) {
      // For product pages, only preload logo
      preloadImages = ['/src/assets/logo.svg'];
    } else {
      // Default: just logo
      preloadImages = ['/src/assets/logo.svg'];
    }
    
    // Remove any existing preload links we added
    document.querySelectorAll('link[data-smart-preload]').forEach(el => el.remove());
    
    // Add preload links for critical images
    preloadImages.forEach(href => {
      const link = createPreloadLink(href);
      link.setAttribute('data-smart-preload', 'true');
      document.head.appendChild(link);
    });
    
    // Preload deferred images after a delay (for likely next navigations)
    const deferredTimeout = setTimeout(() => {
      deferredImages.forEach(src => {
        preloadImage(src).catch(() => {
          // Silent fail for deferred preloads
        });
      });
    }, 2000);
    
    return () => {
      clearTimeout(deferredTimeout);
    };
  }, [location.pathname]);
};

/**
 * Preload images for a specific product
 */
export const preloadProductImages = (images: string[]) => {
  // Only preload first 2 images immediately
  images.slice(0, 2).forEach(src => {
    preloadImage(src).catch(() => {});
  });
};

/**
 * Preload common navigation targets based on current page
 */
export const useNavigationPreload = () => {
  const location = useLocation();
  
  useEffect(() => {
    const preloadNavigationTargets = () => {
      const currentPath = location.pathname;
      
      // From home, users often go to collection
      if (currentPath === '/') {
        preloadImage('/src/assets/banners/natal-farm-rio-banner.png').catch(() => {});
      }
      
      // From collection, they might go to products (handled by hover)
    };
    
    // Delay navigation preloading to not block main content
    const timeout = setTimeout(preloadNavigationTargets, 3000);
    
    return () => clearTimeout(timeout);
  }, [location.pathname]);
};
