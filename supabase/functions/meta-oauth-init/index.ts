import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const metaAppId = Deno.env.get('META_APP_ID');
    const metaAppSecret = Deno.env.get('META_APP_SECRET');

    if (!metaAppId || !metaAppSecret) {
      console.error('META_APP_ID or META_APP_SECRET not configured');
      return new Response(
        JSON.stringify({ error: 'Meta App credentials not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get the redirect URL from request body or use default
    const { redirect_url } = await req.json().catch(() => ({}));
    const finalRedirectUrl = redirect_url || `${supabaseUrl}/functions/v1/meta-oauth-callback`;

    // Generate a random state for CSRF protection
    const state = crypto.randomUUID();

    // Store the state in the database
    const { error: insertError } = await supabase
      .from('meta_oauth_state')
      .insert({
        state,
        redirect_url: finalRedirectUrl,
      });

    if (insertError) {
      console.error('Error storing OAuth state:', insertError);
      return new Response(
        JSON.stringify({ error: 'Failed to initialize OAuth' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Build the Meta OAuth URL
    // Permissions for ads management
    const scopes = [
      'ads_management',
      'ads_read',
      'business_management',
      'pages_read_engagement',
      'pages_show_list',
    ].join(',');

    const callbackUrl = `${supabaseUrl}/functions/v1/meta-oauth-callback`;

    const oauthUrl = new URL('https://www.facebook.com/v18.0/dialog/oauth');
    oauthUrl.searchParams.set('client_id', metaAppId);
    oauthUrl.searchParams.set('redirect_uri', callbackUrl);
    oauthUrl.searchParams.set('state', state);
    oauthUrl.searchParams.set('scope', scopes);
    oauthUrl.searchParams.set('response_type', 'code');

    console.log('Generated OAuth URL for Meta Ads');

    return new Response(
      JSON.stringify({ 
        oauth_url: oauthUrl.toString(),
        state,
        expires_in: '30 minutes'
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  } catch (error) {
    console.error('Error in meta-oauth-init:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
