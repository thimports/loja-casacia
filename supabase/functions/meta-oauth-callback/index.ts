import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AdAccount {
  id: string;
  name: string;
  account_status: number;
  currency?: string;
  business?: {
    id: string;
    name: string;
  };
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const metaAppId = Deno.env.get('META_APP_ID')!;
    const metaAppSecret = Deno.env.get('META_APP_SECRET')!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get the code and state from the URL
    const url = new URL(req.url);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const errorParam = url.searchParams.get('error');
    const errorReason = url.searchParams.get('error_reason');
    const errorDescription = url.searchParams.get('error_description');

    // Handle user denial
    if (errorParam) {
      console.error('OAuth error:', errorParam, errorReason, errorDescription);
      return new Response(
        generateHtmlResponse('error', `Autorização negada: ${errorDescription || errorReason || errorParam}`),
        { status: 200, headers: { 'Content-Type': 'text/html' } }
      );
    }

    if (!code || !state) {
      console.error('Missing code or state in OAuth callback');
      return new Response(
        generateHtmlResponse('error', 'Parâmetros de autorização inválidos'),
        { status: 200, headers: { 'Content-Type': 'text/html' } }
      );
    }

    // Verify the state
    const { data: stateData, error: stateError } = await supabase
      .from('meta_oauth_state')
      .select('*')
      .eq('state', state)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (stateError || !stateData) {
      console.error('Invalid or expired state:', stateError);
      return new Response(
        generateHtmlResponse('error', 'Link expirado ou inválido. Por favor, tente novamente.'),
        { status: 200, headers: { 'Content-Type': 'text/html' } }
      );
    }

    // Delete the used state
    await supabase.from('meta_oauth_state').delete().eq('state', state);

    // Exchange code for access token
    const callbackUrl = `${supabaseUrl}/functions/v1/meta-oauth-callback`;
    const tokenUrl = new URL('https://graph.facebook.com/v18.0/oauth/access_token');
    tokenUrl.searchParams.set('client_id', metaAppId);
    tokenUrl.searchParams.set('client_secret', metaAppSecret);
    tokenUrl.searchParams.set('redirect_uri', callbackUrl);
    tokenUrl.searchParams.set('code', code);

    const tokenResponse = await fetch(tokenUrl.toString());
    const tokenData = await tokenResponse.json();

    if (tokenData.error) {
      console.error('Error exchanging code for token:', tokenData.error);
      return new Response(
        generateHtmlResponse('error', `Erro ao obter token: ${tokenData.error.message}`),
        { status: 200, headers: { 'Content-Type': 'text/html' } }
      );
    }

    const accessToken = tokenData.access_token;
    const expiresIn = tokenData.expires_in; // seconds

    // Get user info
    const userInfoResponse = await fetch(
      `https://graph.facebook.com/v18.0/me?fields=id,name&access_token=${accessToken}`
    );
    const userInfo = await userInfoResponse.json();

    // Check if this user already has a token
    const { data: existingToken } = await supabase
      .from('meta_oauth_tokens')
      .select('id')
      .eq('user_id', userInfo.id)
      .maybeSingle();

    // Collect all ad accounts from user directly and from all businesses
    const allAdAccounts: AdAccount[] = [];

    // 1. Get ad accounts directly accessible by user
    console.log('Fetching direct ad accounts...');
    const directAccountsResponse = await fetch(
      `https://graph.facebook.com/v18.0/me/adaccounts?fields=id,name,account_status,currency&limit=100&access_token=${accessToken}`
    );
    const directAccountsData = await directAccountsResponse.json();

    if (directAccountsData.data) {
      for (const acc of directAccountsData.data) {
        allAdAccounts.push({
          id: acc.id,
          name: acc.name,
          account_status: acc.account_status,
          currency: acc.currency,
        });
      }
      console.log(`Found ${directAccountsData.data.length} direct ad accounts`);
    }

    // 2. Get all businesses the user has access to
    console.log('Fetching businesses...');
    const businessesResponse = await fetch(
      `https://graph.facebook.com/v18.0/me/businesses?fields=id,name&limit=100&access_token=${accessToken}`
    );
    const businessesData = await businessesResponse.json();

    if (businessesData.data) {
      console.log(`Found ${businessesData.data.length} businesses`);
      
      // For each business, get its ad accounts
      for (const business of businessesData.data) {
        console.log(`Fetching ad accounts for business: ${business.name}`);
        const bmAccountsResponse = await fetch(
          `https://graph.facebook.com/v18.0/${business.id}/owned_ad_accounts?fields=id,name,account_status,currency&limit=100&access_token=${accessToken}`
        );
        const bmAccountsData = await bmAccountsResponse.json();

        if (bmAccountsData.data) {
          for (const acc of bmAccountsData.data) {
            const exists = allAdAccounts.some(a => a.id === acc.id);
            if (!exists) {
              allAdAccounts.push({
                id: acc.id,
                name: acc.name,
                account_status: acc.account_status,
                currency: acc.currency,
                business: {
                  id: business.id,
                  name: business.name,
                },
              });
            }
          }
          console.log(`Found ${bmAccountsData.data.length} ad accounts in business ${business.name}`);
        }

        // Also get client ad accounts
        const clientAccountsResponse = await fetch(
          `https://graph.facebook.com/v18.0/${business.id}/client_ad_accounts?fields=id,name,account_status,currency&limit=100&access_token=${accessToken}`
        );
        const clientAccountsData = await clientAccountsResponse.json();

        if (clientAccountsData.data) {
          for (const acc of clientAccountsData.data) {
            const exists = allAdAccounts.some(a => a.id === acc.id);
            if (!exists) {
              allAdAccounts.push({
                id: acc.id,
                name: acc.name,
                account_status: acc.account_status,
                currency: acc.currency,
                business: {
                  id: business.id,
                  name: business.name + ' (Cliente)',
                },
              });
            }
          }
        }
      }
    }

    console.log(`Total ad accounts found: ${allAdAccounts.length}`);

    // Calculate expiration date
    const expiresAt = expiresIn 
      ? new Date(Date.now() + expiresIn * 1000).toISOString()
      : null;

    // Get the first active account for display
    const firstActiveAccount = allAdAccounts.find(acc => acc.account_status === 1) || allAdAccounts[0];

    let tokenId: string;

    if (existingToken) {
      // Update existing token for this user
      const { error: updateError } = await supabase
        .from('meta_oauth_tokens')
        .update({
          access_token: accessToken,
          expires_at: expiresAt,
          user_name: userInfo.name,
          ad_account_id: firstActiveAccount?.id || null,
          ad_account_name: firstActiveAccount?.name || null,
          scopes: ['ads_management', 'ads_read', 'business_management'],
        })
        .eq('id', existingToken.id);

      if (updateError) {
        console.error('Error updating token:', updateError);
        return new Response(
          generateHtmlResponse('error', 'Erro ao salvar token'),
          { status: 200, headers: { 'Content-Type': 'text/html' } }
        );
      }
      tokenId = existingToken.id;

      // Delete old ad accounts for this token
      await supabase.from('meta_ad_accounts').delete().eq('token_id', tokenId);
    } else {
      // Insert new token for this user (supports multiple profiles)
      const { data: newToken, error: insertError } = await supabase
        .from('meta_oauth_tokens')
        .insert({
          access_token: accessToken,
          expires_at: expiresAt,
          user_id: userInfo.id,
          user_name: userInfo.name,
          ad_account_id: firstActiveAccount?.id || null,
          ad_account_name: firstActiveAccount?.name || null,
          scopes: ['ads_management', 'ads_read', 'business_management'],
        })
        .select('id')
        .single();

      if (insertError || !newToken) {
        console.error('Error inserting token:', insertError);
        return new Response(
          generateHtmlResponse('error', 'Erro ao salvar token'),
          { status: 200, headers: { 'Content-Type': 'text/html' } }
        );
      }
      tokenId = newToken.id;
    }

    // Insert all ad accounts
    if (allAdAccounts.length > 0) {
      const accountsToInsert = allAdAccounts.map((acc, index) => ({
        token_id: tokenId,
        account_id: acc.id,
        account_name: acc.name,
        business_id: acc.business?.id || null,
        business_name: acc.business?.name || null,
        account_status: acc.account_status,
        currency: acc.currency || null,
        is_selected: index === 0,
      }));

      const { error: accountsError } = await supabase
        .from('meta_ad_accounts')
        .insert(accountsToInsert);

      if (accountsError) {
        console.error('Error inserting ad accounts:', accountsError);
      }
    }

    console.log('Meta OAuth completed successfully for user:', userInfo.name);

    return new Response(
      generateHtmlResponse('success', `Conectado com sucesso!\n\nUsuário: ${userInfo.name}\nContas de anúncios encontradas: ${allAdAccounts.length}`),
      { status: 200, headers: { 'Content-Type': 'text/html' } }
    );

  } catch (error) {
    console.error('Error in meta-oauth-callback:', error);
    return new Response(
      generateHtmlResponse('error', 'Erro interno do servidor'),
      { status: 200, headers: { 'Content-Type': 'text/html' } }
    );
  }
});

function generateHtmlResponse(type: 'success' | 'error', message: string): string {
  const isSuccess = type === 'success';
  const bgColor = isSuccess ? '#10b981' : '#ef4444';
  const icon = isSuccess ? '✓' : '✗';
  
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${isSuccess ? 'Autorização Concluída' : 'Erro na Autorização'}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f3f4f6;
      padding: 20px;
    }
    .container {
      max-width: 400px;
      width: 100%;
      background: white;
      border-radius: 12px;
      padding: 40px;
      text-align: center;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
    }
    .icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: ${bgColor};
      color: white;
      font-size: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
    }
    h1 {
      color: #111827;
      font-size: 24px;
      margin-bottom: 12px;
    }
    p {
      color: #6b7280;
      line-height: 1.6;
      white-space: pre-line;
    }
    .close-hint {
      margin-top: 24px;
      color: #9ca3af;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="icon">${icon}</div>
    <h1>${isSuccess ? 'Autorização Concluída!' : 'Erro na Autorização'}</h1>
    <p>${message}</p>
    <p class="close-hint">Você pode fechar esta janela.</p>
  </div>
  <script>
    setTimeout(() => {
      window.close();
    }, 5000);
  </script>
</body>
</html>
`;
}
