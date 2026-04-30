import { useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

const getOrCreateSessionId = (): string => {
  const storedSessionId = sessionStorage.getItem('presence_session_id');
  const storedSessionDate = sessionStorage.getItem('presence_session_date');
  const today = new Date().toDateString();
  
  // If session exists and is from today, use it
  if (storedSessionId && storedSessionDate === today) {
    return storedSessionId;
  }
  
  // Create new session (new day or no session)
  const newSessionId = crypto.randomUUID();
  sessionStorage.setItem('presence_session_id', newSessionId);
  sessionStorage.setItem('presence_session_date', today);
  
  // Clear tracked pages for new day
  sessionStorage.removeItem('tracked_pages');
  
  return newSessionId;
};

interface UTMParams {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
}

const captureUTMFromURL = (): UTMParams | null => {
  const params = new URLSearchParams(window.location.search);
  const utm_source = params.get('utm_source');
  const utm_medium = params.get('utm_medium');
  const utm_campaign = params.get('utm_campaign');
  const utm_content = params.get('utm_content');
  const utm_term = params.get('utm_term');

  // Only return if at least one UTM param exists
  if (utm_source || utm_medium || utm_campaign || utm_content || utm_term) {
    return { utm_source, utm_medium, utm_campaign, utm_content, utm_term };
  }
  return null;
};

const getUTMParams = (): UTMParams => {
  // Check URL first for fresh UTM params
  const urlUtms = captureUTMFromURL();
  if (urlUtms) {
    // Save to session storage
    sessionStorage.setItem('utm_params', JSON.stringify(urlUtms));
    return urlUtms;
  }

  // Fall back to stored UTMs
  const stored = sessionStorage.getItem('utm_params');
  if (stored) {
    return JSON.parse(stored);
  }

  return {
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    utm_content: null,
    utm_term: null
  };
};

interface GeoData {
  country: string | null;
  country_code: string | null;
  ip_address: string | null;
}

const getGeoData = async (): Promise<GeoData> => {
  // Check if already cached
  const stored = sessionStorage.getItem('geo_data');
  if (stored) {
    return JSON.parse(stored);
  }

  // Try multiple geo APIs for reliability
  const geoApis = [
    'https://ipapi.co/json/',
    'https://api.ipify.org?format=json',
    'https://ipinfo.io/json'
  ];

  for (const apiUrl of geoApis) {
    try {
      const response = await fetch(apiUrl, {
        signal: AbortSignal.timeout(3000)
      });
      
      if (response.ok) {
        const data = await response.json();
        
        let geoData: GeoData;
        
        if (apiUrl.includes('ipapi.co')) {
          geoData = {
            country: data.country_name || null,
            country_code: data.country_code || null,
            ip_address: data.ip || null
          };
        } else if (apiUrl.includes('ipify')) {
          geoData = {
            country: null,
            country_code: null,
            ip_address: data.ip || null
          };
        } else {
          // ipinfo.io format
          geoData = {
            country: data.country || null,
            country_code: data.country || null,
            ip_address: data.ip || null
          };
        }
        
        sessionStorage.setItem('geo_data', JSON.stringify(geoData));
        return geoData;
      }
    } catch (error) {
      console.log(`Geo API ${apiUrl} failed, trying next...`);
    }
  }

  return { country: null, country_code: null, ip_address: null };
};

// Get local date in YYYY-MM-DD format (respects user's timezone)
const getLocalDateString = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Determine page type from path
const getPageType = (path: string): string | null => {
  if (path === '/') return 'home';
  if (path.includes('/colecao')) return 'colecao';
  if (path.includes('/produto')) return 'produto';
  if (path.includes('/checkout')) return 'checkout';
  if (path.includes('/wishlist')) return 'wishlist';
  return null;
};

// Track daily page statistics
const trackDailyPageStat = async (sessionId: string, pageType: string) => {
  try {
    const today = getLocalDateString(); // Uses local timezone

    // Check if this session already counted for this page type today
    const { data: existing } = await supabase
      .from('session_page_tracking')
      .select('id')
      .eq('date', today)
      .eq('page_type', pageType)
      .eq('session_id', sessionId)
      .maybeSingle();

    if (existing) {
      // Already counted, just increment total views
      const { data: statsData } = await supabase
        .from('daily_page_stats')
        .select('id, total_views')
        .eq('date', today)
        .eq('page_type', pageType)
        .maybeSingle();

      if (statsData) {
        await supabase
          .from('daily_page_stats')
          .update({ total_views: statsData.total_views + 1 })
          .eq('id', statsData.id);
      }
      return;
    }

    // New session for this page type today - track it
    const { error: trackError } = await supabase
      .from('session_page_tracking')
      .insert({
        date: today,
        page_type: pageType,
        session_id: sessionId
      });

    if (trackError) {
      // Might be a race condition duplicate, ignore
      if (!trackError.message.includes('duplicate')) {
        console.error('Error tracking session:', trackError);
      }
      return;
    }

    // Update or create daily stats
    const { data: statsData } = await supabase
      .from('daily_page_stats')
      .select('id, unique_sessions, total_views')
      .eq('date', today)
      .eq('page_type', pageType)
      .maybeSingle();

    if (statsData) {
      // Update existing stats
      await supabase
        .from('daily_page_stats')
        .update({
          unique_sessions: statsData.unique_sessions + 1,
          total_views: statsData.total_views + 1
        })
        .eq('id', statsData.id);
    } else {
      // Create new stats entry
      await supabase
        .from('daily_page_stats')
        .insert({
          date: today,
          page_type: pageType,
          unique_sessions: 1,
          total_views: 1
        });
    }
  } catch (error) {
    console.error('Error tracking daily page stat:', error);
  }
};

// Get checkout step name from step number
const getCheckoutStepName = (step: number | null): string | null => {
  if (!step) return null;
  const steps: Record<number, string> = {
    1: 'Email',
    2: 'Dados',
    3: 'Endereço',
    4: 'Entrega',
    5: 'Pagamento'
  };
  return steps[step] || null;
};

export const usePresenceTracker = () => {
  const location = useLocation();
  const sessionIdRef = useRef<string>(getOrCreateSessionId());
  const intervalRef = useRef<number | null>(null);
  const geoDataRef = useRef<GeoData | null>(null);
  const geoDataFetchedRef = useRef(false);
  const trackedPagesRef = useRef<Set<string>>(new Set());
  const lastSessionDateRef = useRef<string>(new Date().toDateString());

  // Check if day changed and reset session if needed
  const checkAndResetSession = useCallback(() => {
    const today = new Date().toDateString();
    if (lastSessionDateRef.current !== today) {
      // Day changed - get new session (will create new one)
      sessionIdRef.current = getOrCreateSessionId();
      trackedPagesRef.current.clear();
      geoDataFetchedRef.current = false;
      lastSessionDateRef.current = today;
    }
  }, []);

  const updatePresence = useCallback(async (currentPage: string, isOnCheckout: boolean, checkoutStep: number | null = null) => {
    try {
      // Check if day changed
      checkAndResetSession();
      
      // Get UTM params fresh (checks URL then storage)
      const utmParams = getUTMParams();
      
      // If geo data not fetched yet, try to get it now
      if (!geoDataFetchedRef.current) {
        const geoData = await getGeoData();
        geoDataRef.current = geoData;
        geoDataFetchedRef.current = true;
      }

      // Track daily page statistics (only once per page type per session)
      const pageType = getPageType(currentPage);
      if (pageType && !trackedPagesRef.current.has(pageType)) {
        trackedPagesRef.current.add(pageType);
        trackDailyPageStat(sessionIdRef.current, pageType);
      }

      // Try to update existing record first
      const { data: existing } = await supabase
        .from('presence_logs')
        .select('id')
        .eq('session_id', sessionIdRef.current);

      const presenceData = {
        current_page: currentPage,
        is_on_checkout: isOnCheckout,
        last_seen_at: new Date().toISOString(),
        checkout_step: getCheckoutStepName(checkoutStep),
        // Include UTM and geo data
        ...utmParams,
        ...geoDataRef.current
      };

      if (existing && existing.length > 0) {
        await supabase
          .from('presence_logs')
          .update(presenceData)
          .eq('session_id', sessionIdRef.current);
      } else {
        await supabase
          .from('presence_logs')
          .insert({
            session_id: sessionIdRef.current,
            ...presenceData
          });
      }
    } catch (error) {
      console.error('Error updating presence:', error);
    }
  }, [checkAndResetSession]);

  useEffect(() => {
    const currentPage = location.pathname;
    const isOnCheckout = currentPage.includes('/checkout');

    // Get checkout step from sessionStorage (set by CheckoutContext)
    const storedStep = sessionStorage.getItem('checkout_current_step');
    const checkoutStep = storedStep ? parseInt(storedStep, 10) : null;

    // Update immediately on page change
    updatePresence(currentPage, isOnCheckout, checkoutStep);

    // Update every 30 seconds to keep session alive
    intervalRef.current = window.setInterval(() => {
      const step = sessionStorage.getItem('checkout_current_step');
      updatePresence(currentPage, isOnCheckout, step ? parseInt(step, 10) : null);
    }, 30000);

    // Cleanup on unmount
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [location.pathname, location.search]); // Also trigger on search params change

  // Cleanup session on page unload
  useEffect(() => {
    const handleUnload = () => {
      // Use sendBeacon for reliable cleanup
      const url = `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/presence_logs?session_id=eq.${sessionIdRef.current}`;
      navigator.sendBeacon(url);
    };

    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, []);
};
