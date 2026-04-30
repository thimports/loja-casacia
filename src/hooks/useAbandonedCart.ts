import { useCallback, useRef, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCart } from '@/contexts/CartContext';
import { CustomerData, AddressData } from '@/contexts/CheckoutContext';

const getOrCreateSessionId = (): string => {
  let sessionId = sessionStorage.getItem('presence_session_id');
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem('presence_session_id', sessionId);
  }
  return sessionId;
};

const getUtmParams = () => {
  const urlParams = new URLSearchParams(window.location.search);
  // Also check sessionStorage for UTMs captured earlier
  const storedUtms = sessionStorage.getItem('utm_params');
  const parsed = storedUtms ? JSON.parse(storedUtms) : {};
  
  return {
    utm_source: urlParams.get('utm_source') || parsed.utm_source || null,
    utm_medium: urlParams.get('utm_medium') || parsed.utm_medium || null,
    utm_campaign: urlParams.get('utm_campaign') || parsed.utm_campaign || null,
    utm_content: urlParams.get('utm_content') || parsed.utm_content || null,
    utm_term: urlParams.get('utm_term') || parsed.utm_term || null,
  };
};

// Track checkout step in daily stats
const trackCheckoutStep = async (sessionId: string, step: string) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const pageType = `checkout_${step}`;

    // Check if already tracked
    const { data: existing } = await supabase
      .from('session_page_tracking')
      .select('id')
      .eq('date', today)
      .eq('page_type', pageType)
      .eq('session_id', sessionId)
      .maybeSingle();

    if (existing) return;

    // Track new session for this step
    const { error: trackError } = await supabase
      .from('session_page_tracking')
      .insert({
        date: today,
        page_type: pageType,
        session_id: sessionId
      });

    if (trackError && !trackError.message.includes('duplicate')) {
      console.error('Error tracking checkout step:', trackError);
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
      await supabase
        .from('daily_page_stats')
        .update({
          unique_sessions: statsData.unique_sessions + 1,
          total_views: statsData.total_views + 1
        })
        .eq('id', statsData.id);
    } else {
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
    console.error('Error tracking checkout step stat:', error);
  }
};

export const useAbandonedCart = () => {
  const { items, totalPrice } = useCart();
  const sessionId = useRef(getOrCreateSessionId());
  const debounceTimer = useRef<number | null>(null);
  const trackedStepsRef = useRef<Set<string>>(new Set());

  // Store UTMs in sessionStorage on mount
  useEffect(() => {
    const utms = getUtmParams();
    if (utms.utm_source || utms.utm_medium || utms.utm_campaign) {
      sessionStorage.setItem('utm_params', JSON.stringify(utms));
    }
  }, []);

  const saveAbandonedCart = useCallback(async (
    customerData?: Partial<CustomerData>,
    addressData?: Partial<AddressData>,
    lastStep?: string
  ) => {
    // Track checkout step in daily stats FIRST (before any early returns)
    // This ensures we always track the step even if there's no customer data
    if (lastStep && !trackedStepsRef.current.has(lastStep)) {
      trackedStepsRef.current.add(lastStep);
      trackCheckoutStep(sessionId.current, lastStep);
    }

    // Only save abandoned cart if there's meaningful data
    const hasCustomerInfo = customerData?.firstName || customerData?.email || customerData?.phone;
    const hasCep = addressData?.cep;
    
    if (!hasCustomerInfo && !hasCep) return;

    const utmParams = getUtmParams();

    try {
      // Check if record exists
      const { data: existing } = await supabase
        .from('abandoned_carts')
        .select('id')
        .eq('session_id', sessionId.current)
        .maybeSingle();

      const cartData = {
        session_id: sessionId.current,
        customer_name: customerData?.firstName && customerData?.lastName 
          ? `${customerData.firstName} ${customerData.lastName}`.trim() 
          : (customerData?.firstName || null),
        customer_email: customerData?.email || null,
        customer_phone: customerData?.phone || null,
        cep: addressData?.cep || null,
        cart_items: items.map(item => ({
          id: item.product.id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          image: item.product.images?.[0] || item.product.image
        })),
        cart_total: Math.round(totalPrice * 100), // Store in cents
        last_step: lastStep || 'dados',
        updated_at: new Date().toISOString(),
        ...utmParams
      };

      if (existing) {
        await supabase
          .from('abandoned_carts')
          .update(cartData)
          .eq('session_id', sessionId.current);
      } else {
        await supabase
          .from('abandoned_carts')
          .insert(cartData);
      }
    } catch (error) {
      console.error('Error saving abandoned cart:', error);
    }
  }, [items, totalPrice]);

  // Debounced save to avoid too many requests
  const debouncedSave = useCallback((
    customerData?: Partial<CustomerData>,
    addressData?: Partial<AddressData>,
    lastStep?: string
  ) => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    debounceTimer.current = window.setTimeout(() => {
      saveAbandonedCart(customerData, addressData, lastStep);
    }, 1500); // Wait 1.5s after last change
  }, [saveAbandonedCart]);

  // Clear abandoned cart after successful purchase
  const clearAbandonedCart = useCallback(async () => {
    try {
      await supabase
        .from('abandoned_carts')
        .delete()
        .eq('session_id', sessionId.current);
    } catch (error) {
      console.error('Error clearing abandoned cart:', error);
    }
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  return {
    saveAbandonedCart: debouncedSave,
    clearAbandonedCart
  };
};
