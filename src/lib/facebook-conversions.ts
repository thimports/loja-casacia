import { supabase } from "@/integrations/supabase/client";

interface UserData {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  externalId?: string;
  ip?: string;
  userAgent?: string;
  fbc?: string; // Facebook click ID from _fbc cookie
  fbp?: string; // Facebook browser ID from _fbp cookie
  fbLoginId?: string; // Facebook Login ID (user's Facebook App-Scoped ID)
  // Address data for better matching
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}

interface CustomData {
  contentIds?: string[];
  contentName?: string;
  contentType?: string;
  contentCategory?: string;
  value?: number;
  currency?: string;
  numItems?: number;
  orderId?: string;
}

// Generate a random string for fbp
const generateRandomString = (length: number): string => {
  const chars = '0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Parse cookies into an object
const parseCookies = (): Record<string, string> => {
  if (typeof document === 'undefined') return {};
  return document.cookie.split(';').reduce((acc, cookie) => {
    const [key, value] = cookie.trim().split('=');
    if (key && value) {
      acc[key] = value;
    }
    return acc;
  }, {} as Record<string, string>);
};

// Set a cookie with proper attributes
const setCookie = (name: string, value: string, days: number = 90) => {
  try {
    const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
    // Try to get root domain for cross-subdomain tracking
    const hostname = window.location.hostname;
    const domainParts = hostname.split('.');
    const rootDomain = domainParts.length > 2 
      ? '.' + domainParts.slice(-2).join('.') 
      : hostname;
    
    document.cookie = `${name}=${value}; expires=${expires}; path=/; domain=${rootDomain}; SameSite=Lax`;
  } catch (e) {
    // Cookie setting may fail in some contexts
    console.warn('[CAPI] Could not set cookie:', name);
  }
};

// Capture and persist fbclid from URL immediately
// This should be called on initial page load
export const captureFbclid = (): string | null => {
  if (typeof window === 'undefined') return null;
  
  const urlParams = new URLSearchParams(window.location.search);
  const fbclid = urlParams.get('fbclid');
  
  if (fbclid) {
    // Store in multiple places for maximum persistence
    const creationTime = Date.now();
    const fbc = `fb.1.${creationTime}.${fbclid}`;
    
    // Store in localStorage (survives session)
    localStorage.setItem('_fbc_stored', fbc);
    localStorage.setItem('_fbc_timestamp', creationTime.toString());
    localStorage.setItem('_fbclid_raw', fbclid);
    
    // Store in sessionStorage (for current session)
    sessionStorage.setItem('fbclid', fbclid);
    sessionStorage.setItem('_fbc_session', fbc);
    
    // Set cookie for pixel deduplication
    setCookie('_fbc', fbc, 90);
    
    console.log('[CAPI] Captured fbclid:', fbclid);
    return fbc;
  }
  
  return null;
};

// Get or create fbp (Facebook Browser ID)
// Format: fb.{version}.{creation_time}.{random_id}
const getOrCreateFbp = (): string => {
  const cookies = parseCookies();
  
  // 1. First priority: Cookie set by Facebook Pixel
  if (cookies['_fbp']) {
    // Sync to localStorage for backup
    localStorage.setItem('_fbp_stored', cookies['_fbp']);
    return cookies['_fbp'];
  }
  
  // 2. Second priority: Our stored fbp in localStorage
  const storedFbp = localStorage.getItem('_fbp_stored');
  if (storedFbp) {
    // Restore cookie if missing
    setCookie('_fbp', storedFbp, 90);
    return storedFbp;
  }
  
  // 3. Generate a new fbp following Facebook's format
  const version = 1;
  const creationTime = Date.now();
  const randomId = generateRandomString(19);
  const newFbp = `fb.${version}.${creationTime}.${randomId}`;
  
  // Store everywhere for maximum persistence
  localStorage.setItem('_fbp_stored', newFbp);
  setCookie('_fbp', newFbp, 90);
  
  console.log('[CAPI] Generated new fbp:', newFbp);
  return newFbp;
};

// Regenerate fbc from stored fbclid if available
const regenerateFbcFromStoredFbclid = (): string | undefined => {
  const storedFbclid = localStorage.getItem('_fbclid_raw');
  if (storedFbclid) {
    const storedTimestamp = localStorage.getItem('_fbc_timestamp');
    const timestamp = storedTimestamp ? parseInt(storedTimestamp, 10) : Date.now();
    const age = Date.now() - timestamp;
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    
    // Only use if less than 7 days old
    if (age < sevenDaysMs) {
      const fbc = `fb.1.${timestamp}.${storedFbclid}`;
      // Restore everywhere
      localStorage.setItem('_fbc_stored', fbc);
      sessionStorage.setItem('_fbc_session', fbc);
      setCookie('_fbc', fbc, 90);
      console.log('[CAPI] Regenerated fbc from stored fbclid');
      return fbc;
    }
  }
  return undefined;
};

// Get fbc (Facebook Click ID) - AGGRESSIVE retrieval from all sources
const getFbc = (): string | undefined => {
  const cookies = parseCookies();
  
  // 1. First priority: Check current URL for fbclid (user just arrived from ad)
  if (typeof window !== 'undefined') {
    const urlParams = new URLSearchParams(window.location.search);
    const fbclid = urlParams.get('fbclid');
    if (fbclid) {
      const creationTime = Date.now();
      const fbc = `fb.1.${creationTime}.${fbclid}`;
      
      // Persist it everywhere
      localStorage.setItem('_fbc_stored', fbc);
      localStorage.setItem('_fbc_timestamp', creationTime.toString());
      localStorage.setItem('_fbclid_raw', fbclid);
      sessionStorage.setItem('_fbc_session', fbc);
      setCookie('_fbc', fbc, 90);
      
      return fbc;
    }
  }
  
  // 2. Second priority: Cookie set by Facebook Pixel or us
  if (cookies['_fbc']) {
    // Sync to localStorage for backup
    localStorage.setItem('_fbc_stored', cookies['_fbc']);
    return cookies['_fbc'];
  }
  
  // 3. Third priority: sessionStorage (current session)
  const sessionFbc = sessionStorage.getItem('_fbc_session');
  if (sessionFbc) {
    // Restore cookie
    setCookie('_fbc', sessionFbc, 90);
    return sessionFbc;
  }
  
  // 4. Fourth priority: localStorage (persistent across sessions)
  const storedFbc = localStorage.getItem('_fbc_stored');
  const storedTimestamp = localStorage.getItem('_fbc_timestamp');
  
  if (storedFbc && storedTimestamp) {
    const age = Date.now() - parseInt(storedTimestamp, 10);
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    
    // Only use if less than 7 days old (Facebook's attribution window)
    if (age < sevenDaysMs) {
      // Restore cookie and sessionStorage
      setCookie('_fbc', storedFbc, 90);
      sessionStorage.setItem('_fbc_session', storedFbc);
      return storedFbc;
    }
  }
  
  // 5. Last resort: Try to regenerate from stored fbclid
  const regenerated = regenerateFbcFromStoredFbclid();
  if (regenerated) {
    return regenerated;
  }
  
  // Clear expired data
  if (storedFbc) {
    localStorage.removeItem('_fbc_stored');
    localStorage.removeItem('_fbc_timestamp');
    localStorage.removeItem('_fbclid_raw');
  }
  
  return undefined;
};

// Get Facebook cookies, fbclid from URL, and fb_login_id if available
const getFacebookCookies = () => {
  // Get or create fbp - ALWAYS have a fbp value
  const fbp = getOrCreateFbp();
  
  // Get fbc if available - try all sources
  const fbc = getFbc();
  
  // Try to get fb_login_id from various sources
  let fbLoginId = localStorage.getItem('fb_login_id') || sessionStorage.getItem('fb_login_id') || undefined;
  
  // Check if Facebook SDK is available and user is connected
  if (!fbLoginId && typeof window !== 'undefined' && (window as any).FB) {
    try {
      (window as any).FB.getLoginStatus((response: any) => {
        if (response.status === 'connected' && response.authResponse?.userID) {
          fbLoginId = response.authResponse.userID;
          localStorage.setItem('fb_login_id', response.authResponse.userID);
        }
      });
    } catch (e) {
      // Silently fail if FB SDK is not properly initialized
    }
  }
  
  return {
    fbc,
    fbp,
    fbLoginId,
  };
};

// Send event to Facebook Conversions API via edge function
const sendServerEvent = async (
  eventName: string,
  eventId: string, // Required for deduplication
  userData: UserData = {},
  customData: CustomData = {}
) => {
  try {
    const fbCookies = getFacebookCookies();
    
    const { data, error } = await supabase.functions.invoke('facebook-conversions', {
      body: {
        eventName,
        eventId, // Pass event ID for deduplication
        eventSourceUrl: window.location.href,
        userData: {
          ...userData,
          userAgent: navigator.userAgent,
          ...fbCookies,
        },
        customData,
      },
    });

    if (error) {
      // Silently fail - don't break user experience if CAPI is not configured
      console.warn('[CAPI] Server event failed:', error.message);
      return;
    }
    
    // Check if response indicates any error (missing config, Facebook API error, etc.)
    if (data?.error) {
      console.warn('[CAPI] Facebook API error:', data.error, data.details);
      return;
    }
    
    console.log(`[CAPI] ${eventName} sent successfully with eventId: ${eventId}`);
  } catch (error) {
    // Silently fail - server-side tracking should never break the user experience
    console.warn('[CAPI] Error sending server event:', error);
  }
};

// Server-side PageView
export const trackServerPageView = (eventId: string, userData?: UserData) => {
  sendServerEvent('PageView', eventId, userData);
};

// Server-side ViewContent
export const trackServerViewContent = (
  product: {
    id: string;
    name: string;
    price: number;
    category?: string;
  },
  eventId: string,
  userData?: UserData
) => {
  sendServerEvent('ViewContent', eventId, userData, {
    contentIds: [product.id],
    contentName: product.name,
    contentCategory: product.category,
    value: product.price,
    currency: 'BRL',
  });
};

// Server-side AddToCart
export const trackServerAddToCart = (
  product: {
    id: string;
    name: string;
    price: number;
    quantity: number;
  },
  eventId: string,
  userData?: UserData
) => {
  sendServerEvent('AddToCart', eventId, userData, {
    contentIds: [product.id],
    contentName: product.name,
    value: product.price * product.quantity,
    currency: 'BRL',
    numItems: product.quantity,
  });
};

// Server-side InitiateCheckout
export const trackServerInitiateCheckout = (
  data: {
    totalValue: number;
    totalItems: number;
    productIds: string[];
  },
  eventId: string,
  userData?: UserData
) => {
  sendServerEvent('InitiateCheckout', eventId, userData, {
    contentIds: data.productIds,
    value: data.totalValue,
    currency: 'BRL',
    numItems: data.totalItems,
  });
};

// Server-side Purchase
export const trackServerPurchase = (
  data: {
    orderId: string;
    totalValue: number;
    productIds: string[];
    totalItems: number;
  },
  eventId: string,
  userData: UserData
) => {
  sendServerEvent('Purchase', eventId, userData, {
    contentIds: data.productIds,
    value: data.totalValue,
    currency: 'BRL',
    numItems: data.totalItems,
    orderId: data.orderId,
  });
};
