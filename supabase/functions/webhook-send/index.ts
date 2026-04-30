import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface WebhookPayload {
  event_type: string;
  data: Record<string, unknown>;
  endpoint_id?: string;
  is_test?: boolean;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { event_type, data, endpoint_id, is_test } = await req.json() as WebhookPayload;

    console.log(`Processing webhook event: ${event_type}`, { endpoint_id, is_test });

    // Get active endpoints for this event type
    let query = supabase
      .from('webhook_endpoints')
      .select('*')
      .eq('is_active', true)
      .contains('events', [event_type]);

    if (endpoint_id) {
      query = supabase
        .from('webhook_endpoints')
        .select('*')
        .eq('id', endpoint_id);
    }

    const { data: endpoints, error: endpointsError } = await query;

    if (endpointsError) {
      console.error('Error fetching endpoints:', endpointsError);
      throw endpointsError;
    }

    if (!endpoints || endpoints.length === 0) {
      console.log('No active endpoints found for event:', event_type);
      return new Response(
        JSON.stringify({ success: true, message: 'No endpoints configured for this event' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const results = [];

    for (const endpoint of endpoints) {
      const payload = {
        event: event_type,
        timestamp: new Date().toISOString(),
        data,
        is_test: is_test || false,
      };

      const payloadString = JSON.stringify(payload);
      
      // Create signature if secret is configured
      let signature = '';
      if (endpoint.secret) {
        const encoder = new TextEncoder();
        const key = encoder.encode(endpoint.secret);
        const message = encoder.encode(payloadString);
        const hmac = await crypto.subtle.importKey(
          'raw',
          key,
          { name: 'HMAC', hash: 'SHA-256' },
          false,
          ['sign']
        );
        const signatureBuffer = await crypto.subtle.sign('HMAC', hmac, message);
        signature = Array.from(new Uint8Array(signatureBuffer))
          .map(b => b.toString(16).padStart(2, '0'))
          .join('');
      }

      // Prepare headers
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'User-Agent': 'Amale-Webhook/1.0',
        'X-Webhook-Event': event_type,
        'X-Webhook-Timestamp': new Date().toISOString(),
        ...(signature && { 'X-Webhook-Signature': `sha256=${signature}` }),
        ...(endpoint.headers || {}),
      };

      // Create log entry
      const { data: logEntry, error: logError } = await supabase
        .from('webhook_logs')
        .insert({
          endpoint_id: endpoint.id,
          direction: 'outgoing',
          event_type,
          payload,
          headers,
          status: 'pending',
        })
        .select()
        .single();

      if (logError) {
        console.error('Error creating log entry:', logError);
      }

      try {
        console.log(`Sending webhook to ${endpoint.url}`);
        
        const response = await fetch(endpoint.url, {
          method: 'POST',
          headers,
          body: payloadString,
        });

        const responseBody = await response.text();
        const success = response.ok;

        // Update log entry
        if (logEntry) {
          await supabase
            .from('webhook_logs')
            .update({
              response_status: response.status,
              response_body: responseBody.substring(0, 10000),
              status: success ? 'success' : 'failed',
              error_message: success ? null : `HTTP ${response.status}`,
              processed_at: new Date().toISOString(),
            })
            .eq('id', logEntry.id);

          // Add to retry queue if failed
          if (!success && !is_test) {
            const retryAt = new Date(Date.now() + 60000); // 1 minute
            await supabase
              .from('webhook_queue')
              .insert({
                log_id: logEntry.id,
                endpoint_id: endpoint.id,
                next_retry_at: retryAt.toISOString(),
                retry_count: 0,
              });
          }
        }

        results.push({
          endpoint_id: endpoint.id,
          endpoint_name: endpoint.name,
          success,
          status: response.status,
        });

        console.log(`Webhook sent to ${endpoint.name}: ${success ? 'SUCCESS' : 'FAILED'} (${response.status})`);

      } catch (fetchError: unknown) {
        const errorMessage = fetchError instanceof Error ? fetchError.message : 'Unknown error';
        console.error(`Error sending to ${endpoint.url}:`, fetchError);

        if (logEntry) {
          await supabase
            .from('webhook_logs')
            .update({
              status: 'failed',
              error_message: errorMessage,
              processed_at: new Date().toISOString(),
            })
            .eq('id', logEntry.id);

          // Add to retry queue
          if (!is_test) {
            const retryAt = new Date(Date.now() + 60000);
            await supabase
              .from('webhook_queue')
              .insert({
                log_id: logEntry.id,
                endpoint_id: endpoint.id,
                next_retry_at: retryAt.toISOString(),
                retry_count: 0,
              });
          }
        }

        results.push({
          endpoint_id: endpoint.id,
          endpoint_name: endpoint.name,
          success: false,
          error: errorMessage,
        });
      }
    }

    return new Response(
      JSON.stringify({ success: true, results }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Webhook send error:', error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
