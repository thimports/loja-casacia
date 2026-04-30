import { useSmartPreload, useNavigationPreload } from '@/hooks/useSmartPreload';

/**
 * Provider component that handles smart preloading throughout the app
 * This should be placed inside BrowserRouter but doesn't render any UI
 */
export const SmartPreloadProvider = () => {
  useSmartPreload();
  useNavigationPreload();
  
  return null;
};
