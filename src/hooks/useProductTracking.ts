import { useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface ProductTrackingOptions {
  productSlug: string;
  productName: string;
}

const getOrCreateSessionId = (): string => {
  let sessionId = sessionStorage.getItem('session_id');
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem('session_id', sessionId);
  }
  return sessionId;
};

export const useProductTracking = ({ productSlug, productName }: ProductTrackingOptions) => {
  const sessionId = getOrCreateSessionId();
  const startTimeRef = useRef<number>(Date.now());
  const maxScrollRef = useRef<number>(0);
  const hasTrackedViewRef = useRef<boolean>(false);
  const eventsTrackedRef = useRef<Set<string>>(new Set());

  // Track a generic event
  const trackEvent = useCallback(async (
    eventType: string, 
    eventData?: Record<string, unknown>,
    includeMetrics: boolean = false
  ) => {
    try {
      const payload = {
        session_id: sessionId,
        product_slug: productSlug,
        product_name: productName,
        event_type: eventType,
        event_data: eventData ? JSON.parse(JSON.stringify(eventData)) : null,
        time_on_page: includeMetrics ? Math.round((Date.now() - startTimeRef.current) / 1000) : null,
        scroll_depth: includeMetrics ? maxScrollRef.current : null,
      };

      await supabase.from('product_interactions').insert(payload);
    } catch (error) {
      console.error('Error tracking product event:', error);
    }
  }, [sessionId, productSlug, productName]);

  // Track view (only once per session per product)
  const trackView = useCallback(async () => {
    if (hasTrackedViewRef.current) return;
    hasTrackedViewRef.current = true;

    await trackEvent('view');
    
    // Update daily stats
    const today = new Date().toISOString().split('T')[0];
    
    try {
      // Check if stats exist for today
      const { data: existingStats } = await supabase
        .from('daily_product_stats')
        .select('id, total_views, unique_sessions')
        .eq('date', today)
        .eq('product_slug', productSlug)
        .maybeSingle();

      if (existingStats) {
        // Update existing stats
        await supabase
          .from('daily_product_stats')
          .update({ 
            total_views: existingStats.total_views + 1,
            unique_sessions: existingStats.unique_sessions + 1 
          })
          .eq('id', existingStats.id);
      } else {
        // Insert new stats
        await supabase
          .from('daily_product_stats')
          .insert({
            date: today,
            product_slug: productSlug,
            product_name: productName,
            total_views: 1,
            unique_sessions: 1
          });
      }
    } catch (error) {
      console.error('Error updating daily product stats:', error);
    }
  }, [productSlug, productName, trackEvent]);

  // Track image scroll/change
  const trackImageChange = useCallback((imageIndex: number) => {
    const eventKey = `image_${imageIndex}`;
    if (eventsTrackedRef.current.has(eventKey)) return;
    eventsTrackedRef.current.add(eventKey);
    
    trackEvent('image_scroll', { imageIndex });
  }, [trackEvent]);

  // Track size click
  const trackSizeClick = useCallback((size: string) => {
    trackEvent('size_click', { size });
    
    // Update daily stats
    const today = new Date().toISOString().split('T')[0];
    supabase
      .from('daily_product_stats')
      .select('id, size_clicks')
      .eq('date', today)
      .eq('product_slug', productSlug)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          supabase
            .from('daily_product_stats')
            .update({ size_clicks: data.size_clicks + 1 })
            .eq('id', data.id)
            .then(() => {});
        }
      });
  }, [productSlug, trackEvent]);

  // Track add to cart click (intent)
  const trackAddToCartClick = useCallback(() => {
    trackEvent('add_to_cart_click', undefined, true);
    
    // Update daily stats
    const today = new Date().toISOString().split('T')[0];
    supabase
      .from('daily_product_stats')
      .select('id, add_to_cart_clicks')
      .eq('date', today)
      .eq('product_slug', productSlug)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          supabase
            .from('daily_product_stats')
            .update({ add_to_cart_clicks: data.add_to_cart_clicks + 1 })
            .eq('id', data.id)
            .then(() => {});
        }
      });
  }, [productSlug, trackEvent]);

  // Track add to cart success
  const trackAddToCartSuccess = useCallback(() => {
    trackEvent('add_to_cart_success', undefined, true);
    
    // Update daily stats
    const today = new Date().toISOString().split('T')[0];
    supabase
      .from('daily_product_stats')
      .select('id, add_to_cart_success')
      .eq('date', today)
      .eq('product_slug', productSlug)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          supabase
            .from('daily_product_stats')
            .update({ add_to_cart_success: data.add_to_cart_success + 1 })
            .eq('id', data.id)
            .then(() => {});
        }
      });
  }, [productSlug, trackEvent]);

  // Track add to cart error (e.g., no size selected)
  const trackAddToCartError = useCallback((reason: string) => {
    trackEvent('add_to_cart_error', { reason }, true);
  }, [trackEvent]);

  // Track scroll depth
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = Math.round((scrollTop / docHeight) * 100);
      
      if (scrollPercent > maxScrollRef.current) {
        maxScrollRef.current = scrollPercent;
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Track view on mount
  useEffect(() => {
    trackView();
  }, [trackView]);

  // Track exit metrics on unmount
  useEffect(() => {
    return () => {
      const timeOnPage = Math.round((Date.now() - startTimeRef.current) / 1000);
      const scrollDepth = maxScrollRef.current;

      // Fire and forget - don't await
      supabase.from('product_interactions').insert({
        session_id: sessionId,
        product_slug: productSlug,
        product_name: productName,
        event_type: 'exit',
        time_on_page: timeOnPage,
        scroll_depth: scrollDepth,
      }).then(() => {});
    };
  }, [sessionId, productSlug, productName]);

  return {
    trackImageChange,
    trackSizeClick,
    trackAddToCartClick,
    trackAddToCartSuccess,
    trackAddToCartError,
  };
};
