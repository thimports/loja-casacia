import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EventData {
  event_name: string;
  event_id?: string; // For deduplication with browser pixel
  event_time: number;
  action_source: string;
  event_source_url?: string;
  user_data: {
    client_ip_address?: string;
    client_user_agent?: string;
    em?: string; // hashed email
    ph?: string; // hashed phone
    fn?: string; // hashed first name
    ln?: string; // hashed last name
    external_id?: string;
    fbc?: string; // Facebook click ID
    fbp?: string; // Facebook browser ID
    fb_login_id?: string; // Facebook Login ID (NOT hashed)
    // Address fields
    ct?: string; // hashed city
    st?: string; // hashed state (2-letter code)
    zp?: string; // hashed zip code
    country?: string; // 2-letter country code (lowercase)
  };
  custom_data?: {
    content_ids?: string[];
    content_name?: string;
    content_type?: string;
    content_category?: string;
    value?: number;
    currency?: string;
    num_items?: number;
    order_id?: string;
  };
}

// Hash function using SHA-256
async function hashData(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data.toLowerCase().trim());
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Convert IPv4 to IPv6-mapped format (::ffff:x.x.x.x)
function convertToIPv6(ip: string): string {
  if (!ip) return ip;
  
  // Check if already IPv6
  if (ip.includes(':')) {
    return ip;
  }
  
  // Check if valid IPv4 (simple validation)
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (ipv4Regex.test(ip)) {
    // Convert to IPv4-mapped IPv6 format
    return `::ffff:${ip}`;
  }
  
  return ip;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get settings from database
    const { data: pixelData } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'facebook_pixel_id')
      .maybeSingle();

    const { data: tokenData } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'facebook_access_token')
      .maybeSingle();

    const pixelId = pixelData?.value;
    const accessToken = tokenData?.value;

    if (!pixelId || !accessToken) {
      console.log('Missing pixel ID or access token');
      // Return 200 with error in body to avoid breaking client
      return new Response(
        JSON.stringify({ success: false, error: 'Missing configuration', details: { hasPixelId: !!pixelId, hasToken: !!accessToken } }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const { 
      eventName,
      eventId, // For deduplication
      eventSourceUrl, 
      userData = {}, 
      customData = {},
      testEventCode
    } = body;

    console.log('Received event:', eventName, { eventId, userData: Object.keys(userData), customData: Object.keys(customData) });

    // Extract first IP from forwarded header (may contain multiple IPs) and convert to IPv6
    const forwardedFor = userData.ip || req.headers.get('x-forwarded-for') || '';
    const rawIp = forwardedFor.split(',')[0]?.trim() || undefined;
    const clientIp = rawIp ? convertToIPv6(rawIp) : undefined;
    
    const hashedUserData: EventData['user_data'] = {
      client_ip_address: clientIp,
      client_user_agent: userData.userAgent || req.headers.get('user-agent') || undefined,
    };

    if (userData.email) {
      hashedUserData.em = await hashData(userData.email);
    }
    if (userData.phone) {
      // Remove non-digits and hash
      const cleanPhone = userData.phone.replace(/\D/g, '');
      hashedUserData.ph = await hashData(cleanPhone);
    }
    if (userData.firstName) {
      hashedUserData.fn = await hashData(userData.firstName);
    }
    if (userData.lastName) {
      hashedUserData.ln = await hashData(userData.lastName);
    }
    if (userData.externalId) {
      hashedUserData.external_id = await hashData(userData.externalId);
    }
    if (userData.fbc) {
      hashedUserData.fbc = userData.fbc;
    }
    if (userData.fbp) {
      hashedUserData.fbp = userData.fbp;
    }
    // fb_login_id should NOT be hashed - it's the user's Facebook App-Scoped ID
    if (userData.fbLoginId) {
      hashedUserData.fb_login_id = userData.fbLoginId;
      console.log('fb_login_id included in event');
    }
    // Address data
    if (userData.city) {
      hashedUserData.ct = await hashData(userData.city);
    }
    if (userData.state) {
      // State should be 2-letter code
      hashedUserData.st = await hashData(userData.state.toLowerCase());
    }
    if (userData.zipCode) {
      // Remove non-digits from zip code
      const cleanZip = userData.zipCode.replace(/\D/g, '');
      hashedUserData.zp = await hashData(cleanZip);
    }
    if (userData.country) {
      // Country code must be hashed too
      hashedUserData.country = await hashData(userData.country.toLowerCase());
    }

    // Build event data
    const eventData: EventData = {
      event_name: eventName,
      event_id: eventId, // Same ID as browser pixel for deduplication
      event_time: Math.floor(Date.now() / 1000),
      action_source: 'website',
      event_source_url: eventSourceUrl,
      user_data: hashedUserData,
    };

    // Add custom data if present
    if (Object.keys(customData).length > 0) {
      eventData.custom_data = {
        content_ids: customData.contentIds,
        content_name: customData.contentName,
        content_type: customData.contentType || 'product',
        content_category: customData.contentCategory,
        value: customData.value,
        currency: customData.currency || 'BRL',
        num_items: customData.numItems,
        order_id: customData.orderId,
      };
    }

    // Build request URL
    let url = `https://graph.facebook.com/v18.0/${pixelId}/events?access_token=${accessToken}`;

    // Build request body
    const requestBody: { data: EventData[]; test_event_code?: string } = {
      data: [eventData],
    };

    // Add test event code if provided
    if (testEventCode) {
      requestBody.test_event_code = testEventCode;
    }

    console.log('Sending to Facebook:', JSON.stringify(requestBody, null, 2));

    // Send to Facebook Conversions API
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('Facebook API error:', result);
      // Return 200 with error in body to avoid breaking client experience
      return new Response(
        JSON.stringify({ success: false, error: 'Facebook API error', details: result }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Facebook API response:', result);

    return new Response(
      JSON.stringify({ success: true, result }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in facebook-conversions function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    // Return 200 with error in body to avoid breaking client experience
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
