import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Retry intervals in milliseconds: 1min, 5min, 15min
const RETRY_INTERVALS = [60000, 300000, 900000];

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('Processing webhook retry queue...');

    // Get items ready for retry
    const { data: queueItems, error: queueError } = await supabase
      .from('webhook_queue')
      .select(`
        *,
        webhook_logs(*),
        webhook_endpoints(*)
      `)
      .lte('next_retry_at', new Date().toISOString())
      .lt('retry_count', 3);

    if (queueError) {
      console.error('Error fetching queue:', queueError);
      throw queueError;
    }

    if (!queueItems || queueItems.length === 0) {
      console.log('No items in retry queue');
      return new Response(
        JSON.stringify({ success: true, message: 'No items to retry', processed: 0 }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Found ${queueItems.length} items to retry`);

    let successCount = 0;
    let failedCount = 0;

    for (const item of queueItems) {
      const { webhook_logs: log, webhook_endpoints: endpoint } = item;

      if (!endpoint || !endpoint.is_active) {
        // Remove from queue if endpoint is inactive or deleted
        await supabase.from('webhook_queue').delete().eq('id', item.id);
        continue;
      }

      const payload = log.payload;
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

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'User-Agent': 'Amale-Webhook/1.0',
        'X-Webhook-Event': log.event_type,
        'X-Webhook-Timestamp': new Date().toISOString(),
        'X-Webhook-Retry': String(item.retry_count + 1),
        ...(signature && { 'X-Webhook-Signature': `sha256=${signature}` }),
        ...(endpoint.headers || {}),
      };

      try {
        console.log(`Retrying webhook to ${endpoint.url} (attempt ${item.retry_count + 1})`);

        const response = await fetch(endpoint.url, {
          method: 'POST',
          headers,
          body: payloadString,
        });

        const responseBody = await response.text();
        const success = response.ok;

        // Update log entry
        await supabase
          .from('webhook_logs')
          .update({
            response_status: response.status,
            response_body: responseBody.substring(0, 10000),
            status: success ? 'success' : 'retrying',
            attempts: item.retry_count + 2,
            error_message: success ? null : `HTTP ${response.status}`,
            processed_at: new Date().toISOString(),
          })
          .eq('id', log.id);

        if (success) {
          // Remove from queue on success
          await supabase.from('webhook_queue').delete().eq('id', item.id);
          successCount++;
          console.log(`Retry successful for ${endpoint.name}`);
        } else {
          // Update retry count and next retry time
          const newRetryCount = item.retry_count + 1;
          
          if (newRetryCount >= item.max_retries) {
            // Mark as permanently failed
            await supabase
              .from('webhook_logs')
              .update({ status: 'failed' })
              .eq('id', log.id);
            await supabase.from('webhook_queue').delete().eq('id', item.id);
            failedCount++;
            console.log(`Max retries reached for ${endpoint.name}`);
          } else {
            // Schedule next retry
            const nextInterval = RETRY_INTERVALS[newRetryCount] || RETRY_INTERVALS[RETRY_INTERVALS.length - 1];
            const nextRetryAt = new Date(Date.now() + nextInterval);
            
            await supabase
              .from('webhook_queue')
              .update({
                retry_count: newRetryCount,
                next_retry_at: nextRetryAt.toISOString(),
              })
              .eq('id', item.id);
            console.log(`Scheduled next retry for ${endpoint.name} at ${nextRetryAt.toISOString()}`);
          }
        }

      } catch (fetchError: unknown) {
        const errorMessage = fetchError instanceof Error ? fetchError.message : 'Unknown error';
        console.error(`Fetch error for ${endpoint.url}:`, fetchError);

        const newRetryCount = item.retry_count + 1;

        await supabase
          .from('webhook_logs')
          .update({
            status: newRetryCount >= item.max_retries ? 'failed' : 'retrying',
            attempts: newRetryCount + 1,
            error_message: errorMessage,
          })
          .eq('id', log.id);

        if (newRetryCount >= item.max_retries) {
          await supabase.from('webhook_queue').delete().eq('id', item.id);
          failedCount++;
        } else {
          const nextInterval = RETRY_INTERVALS[newRetryCount] || RETRY_INTERVALS[RETRY_INTERVALS.length - 1];
          const nextRetryAt = new Date(Date.now() + nextInterval);
          
          await supabase
            .from('webhook_queue')
            .update({
              retry_count: newRetryCount,
              next_retry_at: nextRetryAt.toISOString(),
            })
            .eq('id', item.id);
        }
      }
    }

    console.log(`Retry processing complete: ${successCount} success, ${failedCount} failed`);

    return new Response(
      JSON.stringify({
        success: true,
        processed: queueItems.length,
        successful: successCount,
        failed: failedCount,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Webhook retry error:', error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
