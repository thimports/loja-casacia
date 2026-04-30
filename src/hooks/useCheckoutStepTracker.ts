import { useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

// Get session ID from sessionStorage
const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem('presence_session_id');
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem('presence_session_id', sessionId);
  }
  return sessionId;
};

// Get local date in YYYY-MM-DD format (respects user's timezone)
const getLocalDateString = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Track checkout step in daily_page_stats
const trackCheckoutStep = async (sessionId: string, stepName: string) => {
  const pageType = `checkout_${stepName}`;
  
  try {
    const today = getLocalDateString();

    // Check if this session already counted for this step today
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

    // New session for this step today - track it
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
        console.error('Error tracking checkout step session:', trackError);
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
    
    console.log(`Tracked checkout step: ${pageType}`);
  } catch (error) {
    console.error('Error tracking checkout step:', error);
  }
};

/**
 * Hook to track checkout step visits
 * @param stepName - The name of the step (dados, endereco, entrega, pagamento)
 */
export const useCheckoutStepTracker = (stepName: string) => {
  const trackedStepsRef = useRef<Set<string>>(new Set());
  const sessionId = useRef(getSessionId());

  useEffect(() => {
    // Track each step only once per session, but allow different steps to be tracked
    if (!trackedStepsRef.current.has(stepName)) {
      trackedStepsRef.current.add(stepName);
      trackCheckoutStep(sessionId.current, stepName);
    }
  }, [stepName]);
};
