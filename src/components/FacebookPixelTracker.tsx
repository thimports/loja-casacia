import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { generateEventId, trackPageView } from "@/lib/facebook-pixel";
import { trackServerPageView, captureFbclid } from "@/lib/facebook-conversions";

// Default fallback pixel ID (will be overridden by database value)
const DEFAULT_PIXEL_ID = "1490915822062347";

export const FacebookPixelTracker = () => {
  const location = useLocation();
  const pixelIdRef = useRef<string | null>(null);
  const isInitializedRef = useRef(false);
  const hasFetchedRef = useRef(false);
  const hasCapturedFbclidRef = useRef(false);

  // Capture fbclid immediately on first render (before pixel initialization)
  useEffect(() => {
    if (hasCapturedFbclidRef.current) return;
    hasCapturedFbclidRef.current = true;
    
    // Capture fbclid from URL immediately on landing
    captureFbclid();
  }, []);

  // Fetch pixel ID from database and initialize pixel
  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    const initializePixel = async () => {
      try {
        const { data } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'facebook_pixel_id')
          .maybeSingle();

        // Use database value or fallback to default
        const pixelId = data?.value || DEFAULT_PIXEL_ID;
        pixelIdRef.current = pixelId;
        
        // Initialize the Facebook Pixel with the correct ID
        if (typeof window !== 'undefined' && window.fbq) {
          window.fbq('init', pixelId);
          isInitializedRef.current = true;
          
          // Track initial PageView with deduplication
          const eventId = generateEventId();
          trackPageView(eventId);
          trackServerPageView(eventId);
          
          console.log('Facebook Pixel initialized with ID:', pixelId);
        }
      } catch (error) {
        console.error('Error fetching pixel ID:', error);
        // Fallback to default pixel ID
        if (typeof window !== 'undefined' && window.fbq && !isInitializedRef.current) {
          window.fbq('init', DEFAULT_PIXEL_ID);
          isInitializedRef.current = true;
          const eventId = generateEventId();
          trackPageView(eventId);
          trackServerPageView(eventId);
        }
      }
    };

    initializePixel();
  }, []);

  // Capture fbclid on every route change (in case they arrive with it on a different page)
  useEffect(() => {
    captureFbclid();
  }, [location.search]);

  // Track PageView on route change (after initial load)
  useEffect(() => {
    // Skip the first render as it's handled by initializePixel
    if (!isInitializedRef.current) return;
    
    if (typeof window !== 'undefined' && window.fbq) {
      const eventId = generateEventId();
      trackPageView(eventId);
      trackServerPageView(eventId);
    }
  }, [location.pathname]);

  return null;
};
