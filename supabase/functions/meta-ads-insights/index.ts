import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CampaignInsight {
  campaign_id: string;
  campaign_name: string;
  status: string;
  objective: string;
  impressions: number;
  clicks: number;
  spend: number;
  reach: number;
  ctr: number;
  cpc: number;
  cpm: number;
  actions?: { action_type: string; value: string }[];
}

interface AccountInsight {
  impressions: number;
  clicks: number;
  spend: number;
  reach: number;
  ctr: number;
  cpc: number;
  cpm: number;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    // Verify authentication
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create client with user's token to verify auth
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Verify user
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    
    if (userError || !user) {
      console.error('Auth error:', userError);
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check admin role using service role client
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    const { data: roleData, error: roleError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (roleError || !roleData) {
      console.error('Not admin:', roleError);
      return new Response(
        JSON.stringify({ error: 'Forbidden - Admin access required' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get the most recent valid token
    const { data: tokenData, error: tokenError } = await supabase
      .from('meta_oauth_tokens')
      .select('id, access_token, ad_account_id, expires_at')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (tokenError || !tokenData) {
      console.error('Error fetching token:', tokenError);
      return new Response(
        JSON.stringify({ error: 'No Meta Ads token found. Please connect your account first.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if token is expired
    if (tokenData.expires_at && new Date(tokenData.expires_at) < new Date()) {
      return new Response(
        JSON.stringify({ error: 'Meta Ads token has expired. Please reconnect your account.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse request body for date range and optional account_id
    const body = await req.json().catch(() => ({}));
    const { date_preset = 'last_7d', account_id } = body;

    const { access_token } = tokenData;

    // Use provided account_id or get selected account from database
    let ad_account_id = account_id;
    
    if (!ad_account_id) {
      // Get selected account from meta_ad_accounts
      const { data: selectedAccount } = await supabase
        .from('meta_ad_accounts')
        .select('account_id')
        .eq('token_id', tokenData.id)
        .eq('is_selected', true)
        .maybeSingle();

      ad_account_id = selectedAccount?.account_id || tokenData.ad_account_id;
    }

    if (!ad_account_id) {
      return new Response(
        JSON.stringify({ error: 'No ad account selected. Please select an ad account.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch account-level insights
    const accountInsightsUrl = new URL(`https://graph.facebook.com/v18.0/${ad_account_id}/insights`);
    accountInsightsUrl.searchParams.set('access_token', access_token);
    accountInsightsUrl.searchParams.set('date_preset', date_preset);
    accountInsightsUrl.searchParams.set('fields', 'impressions,clicks,spend,reach,ctr,cpc,cpm,actions');

    console.log('Fetching account insights for:', ad_account_id);

    const accountResponse = await fetch(accountInsightsUrl.toString());
    const accountData = await accountResponse.json();

    if (accountData.error) {
      console.error('Meta API error (account insights):', accountData.error);
      return new Response(
        JSON.stringify({ error: accountData.error.message || 'Failed to fetch account insights' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch campaigns
    const campaignsUrl = new URL(`https://graph.facebook.com/v18.0/${ad_account_id}/campaigns`);
    campaignsUrl.searchParams.set('access_token', access_token);
    campaignsUrl.searchParams.set('fields', 'id,name,status,objective,insights.date_preset(' + date_preset + '){impressions,clicks,spend,reach,ctr,cpc,cpm,actions}');
    campaignsUrl.searchParams.set('limit', '50');

    console.log('Fetching campaigns...');

    const campaignsResponse = await fetch(campaignsUrl.toString());
    const campaignsData = await campaignsResponse.json();

    if (campaignsData.error) {
      console.error('Meta API error (campaigns):', campaignsData.error);
      // Continue with account data even if campaigns fail
    }

    // Process account insights
    const accountInsight: AccountInsight = {
      impressions: 0,
      clicks: 0,
      spend: 0,
      reach: 0,
      ctr: 0,
      cpc: 0,
      cpm: 0,
    };

    if (accountData.data && accountData.data.length > 0) {
      const data = accountData.data[0];
      accountInsight.impressions = parseInt(data.impressions || '0');
      accountInsight.clicks = parseInt(data.clicks || '0');
      accountInsight.spend = parseFloat(data.spend || '0');
      accountInsight.reach = parseInt(data.reach || '0');
      accountInsight.ctr = parseFloat(data.ctr || '0');
      accountInsight.cpc = parseFloat(data.cpc || '0');
      accountInsight.cpm = parseFloat(data.cpm || '0');
    }

    // Process campaigns
    const campaigns: CampaignInsight[] = [];
    if (campaignsData.data) {
      for (const campaign of campaignsData.data) {
        const insight: CampaignInsight = {
          campaign_id: campaign.id,
          campaign_name: campaign.name,
          status: campaign.status,
          objective: campaign.objective,
          impressions: 0,
          clicks: 0,
          spend: 0,
          reach: 0,
          ctr: 0,
          cpc: 0,
          cpm: 0,
        };

        if (campaign.insights && campaign.insights.data && campaign.insights.data.length > 0) {
          const insightData = campaign.insights.data[0];
          insight.impressions = parseInt(insightData.impressions || '0');
          insight.clicks = parseInt(insightData.clicks || '0');
          insight.spend = parseFloat(insightData.spend || '0');
          insight.reach = parseInt(insightData.reach || '0');
          insight.ctr = parseFloat(insightData.ctr || '0');
          insight.cpc = parseFloat(insightData.cpc || '0');
          insight.cpm = parseFloat(insightData.cpm || '0');
          insight.actions = insightData.actions;
        }

        campaigns.push(insight);
      }
    }

    console.log(`Fetched ${campaigns.length} campaigns`);

    return new Response(
      JSON.stringify({
        account: accountInsight,
        campaigns,
        date_preset,
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  } catch (error) {
    console.error('Error in meta-ads-insights:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
