import { useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface ClickHeatmapOptions {
  productSlug: string;
  productName: string;
  enabled?: boolean;
}

const getOrCreateSessionId = (): string => {
  let sessionId = sessionStorage.getItem('session_id');
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem('session_id', sessionId);
  }
  return sessionId;
};

export const useClickHeatmap = ({ productSlug, productName, enabled = true }: ClickHeatmapOptions) => {
  const sessionId = getOrCreateSessionId();

  const trackClick = useCallback(async (event: MouseEvent) => {
    if (!enabled) return;
    
    const target = event.target as HTMLElement;
    
    // Get normalized position (percentage of viewport)
    const clickX = (event.clientX / window.innerWidth) * 100;
    const clickY = ((event.clientY + window.scrollY) / document.documentElement.scrollHeight) * 100;
    
    // Get element info
    const elementClicked = target.tagName.toLowerCase();
    const elementId = target.id || null;
    const elementClass = target.className && typeof target.className === 'string' 
      ? target.className.split(' ').slice(0, 3).join(' ') 
      : null;

    try {
      await supabase.from('product_click_heatmap').insert({
        session_id: sessionId,
        product_slug: productSlug,
        product_name: productName,
        click_x: clickX,
        click_y: clickY,
        viewport_width: window.innerWidth,
        viewport_height: window.innerHeight,
        element_clicked: elementClicked,
        element_id: elementId,
        element_class: elementClass,
      });
    } catch (error) {
      console.error('Error tracking click:', error);
    }
  }, [enabled, sessionId, productSlug, productName]);

  useEffect(() => {
    if (!enabled) return;

    const handleClick = (event: MouseEvent) => {
      trackClick(event);
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [enabled, trackClick]);

  return { trackClick };
};
