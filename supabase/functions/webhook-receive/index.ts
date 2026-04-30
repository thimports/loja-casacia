import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-webhook-token, x-webhook-signature',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get token from header or query param
    const url = new URL(req.url);
    const token = req.headers.get('x-webhook-token') || url.searchParams.get('token');

    if (!token) {
      console.log('Missing webhook token');
      return new Response(
        JSON.stringify({ error: 'Missing webhook token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate token
    const { data: tokenData, error: tokenError } = await supabase
      .from('incoming_webhook_tokens')
      .select('*')
      .eq('token', token)
      .eq('is_active', true)
      .single();

    if (tokenError || !tokenData) {
      console.log('Invalid or inactive webhook token');
      return new Response(
        JSON.stringify({ error: 'Invalid or inactive webhook token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Update last used
    await supabase
      .from('incoming_webhook_tokens')
      .update({ last_used_at: new Date().toISOString() })
      .eq('id', tokenData.id);

    // Parse payload
    let payload: Record<string, unknown>;
    const contentType = req.headers.get('content-type') || '';
    
    if (contentType.includes('application/json')) {
      payload = await req.json();
    } else if (contentType.includes('application/x-www-form-urlencoded')) {
      const formData = await req.formData();
      payload = Object.fromEntries(formData);
    } else {
      payload = { raw_body: await req.text() };
    }

    // Get all headers
    const headers: Record<string, string> = {};
    req.headers.forEach((value, key) => {
      headers[key] = value;
    });

    // Determine event type
    const eventType = (payload.event as string) || (payload.type as string) || (payload.action as string) || 'incoming_webhook';

    // Log the incoming webhook
    const { data: logEntry, error: logError } = await supabase
      .from('webhook_logs')
      .insert({
        direction: 'incoming',
        event_type: eventType,
        payload,
        headers,
        status: 'success',
        processed_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (logError) {
      console.error('Error logging webhook:', logError);
    }

    console.log(`Received incoming webhook: ${eventType} from token ${tokenData.name}`);

    // Process specific event types
    let processingResult: { processed: boolean; action: string | null } = { processed: false, action: null };

    switch (eventType) {
      case 'order_status_update':
        // Example: Update order status in your system
        console.log('Processing order status update:', payload);
        processingResult = { processed: true, action: 'order_status_updated' };
        break;

      case 'inventory_update':
        // Example: Update inventory
        console.log('Processing inventory update:', payload);
        processingResult = { processed: true, action: 'inventory_updated' };
        break;

      case 'customer_update':
        // Example: Update customer data
        console.log('Processing customer update:', payload);
        processingResult = { processed: true, action: 'customer_updated' };
        break;

      default:
        console.log('Webhook received and logged, no specific processing');
        processingResult = { processed: true, action: 'logged' };
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Webhook received successfully',
        log_id: logEntry?.id,
        processing: processingResult,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Webhook receive error:', error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
