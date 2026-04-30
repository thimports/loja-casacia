import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const UTMIFY_API_URL = "https://api.utmify.com.br/api-credentials/orders";

// === TYPES ===
interface UTMifyOrderPayload {
  orderId: string;
  platform: string;
  paymentMethod: string;
  status: 'waiting_payment' | 'paid' | 'refunded' | 'chargedback';
  createdAt: string;
  approvedDate: string | null;
  refundedAt: string | null;
  customer: {
    name: string;
    email: string;
    phone: string | null;
    document: string;
    country: string;
  };
  products: Array<{
    id: string;
    name: string;
    planId: string | null;
    planName: string | null;
    quantity: number;
    priceInCents: number;
  }>;
  trackingParameters: {
    src: string | null;
    sck: string | null;
    utm_source: string | null;
    utm_campaign: string | null;
    utm_medium: string | null;
    utm_content: string | null;
    utm_term: string | null;
  };
  commission: {
    totalPriceInCents: number;
    gatewayFeeInCents: number;
    userCommissionInCents: number;
  };
  isTest?: boolean;
}

interface UTMifyConfig {
  api_token: string;
  is_active: boolean;
  platform_name: string;
  gateway_fee_percentage: number;
}

interface OrderData {
  orderId: string;
  amount: number; // in cents
  paymentMethod: 'pix' | 'credit_card';
  status: 'waiting_payment' | 'paid' | 'refunded' | 'chargedback';
  customer: {
    name: string;
    email: string;
    phone?: string | null;
    document: string;
  };
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    unitPrice: number; // in cents
  }>;
  utmParams?: {
    utm_source?: string | null;
    utm_medium?: string | null;
    utm_campaign?: string | null;
    utm_content?: string | null;
    utm_term?: string | null;
  };
  createdAt: string;
  approvedDate?: string | null;
  refundedAt?: string | null;
  isTest?: boolean;
}

// === HELPER FUNCTIONS ===
function formatDateForUTMify(isoDate: string): string {
  // Convert ISO string to "YYYY-MM-DD HH:MM:SS" format
  const date = new Date(isoDate);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  const seconds = String(date.getUTCSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function mapPaymentMethod(method: string): string {
  const methodMap: Record<string, string> = {
    'pix': 'pix',
    'credit_card': 'credit_card',
    'creditcard': 'credit_card',
    'boleto': 'billet',
  };
  return methodMap[method.toLowerCase()] || method;
}

function calculateGatewayFee(amountCents: number, feePercentage: number): number {
  return Math.round(amountCents * (feePercentage / 100));
}

// === MAIN HANDLER ===
serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      console.error("❌ Variáveis de ambiente não configuradas");
      return new Response(
        JSON.stringify({ success: false, error: "Configuração inválida" }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Get UTMify config
    const { data: configData, error: configError } = await supabase
      .from('utmify_config')
      .select('*')
      .limit(1)
      .maybeSingle();

    if (configError) {
      console.error("❌ Erro ao buscar config UTMify:", configError);
      return new Response(
        JSON.stringify({ success: false, error: "Erro ao buscar configuração" }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!configData) {
      console.log("⚠️ UTMify não configurado - ignorando envio");
      return new Response(
        JSON.stringify({ success: true, skipped: true, reason: "UTMify não configurado" }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const config = configData as UTMifyConfig;

    if (!config.is_active) {
      console.log("⚠️ UTMify desativado - ignorando envio");
      return new Response(
        JSON.stringify({ success: true, skipped: true, reason: "UTMify desativado" }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!config.api_token) {
      console.error("❌ API Token UTMify não configurado");
      return new Response(
        JSON.stringify({ success: false, error: "API Token não configurado" }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse order data from request
    const orderData: OrderData = await req.json();
    console.log("📦 Dados do pedido recebidos:", JSON.stringify(orderData, null, 2));

    // Calculate fees
    const gatewayFee = calculateGatewayFee(orderData.amount, config.gateway_fee_percentage);
    const userCommission = orderData.amount - gatewayFee;

    // Build UTMify payload
    const utmifyPayload: UTMifyOrderPayload = {
      orderId: orderData.orderId,
      platform: config.platform_name || 'Amale',
      paymentMethod: mapPaymentMethod(orderData.paymentMethod),
      status: orderData.status,
      createdAt: formatDateForUTMify(orderData.createdAt),
      approvedDate: orderData.approvedDate ? formatDateForUTMify(orderData.approvedDate) : null,
      refundedAt: orderData.refundedAt ? formatDateForUTMify(orderData.refundedAt) : null,
      customer: {
        name: orderData.customer.name,
        email: orderData.customer.email,
        phone: orderData.customer.phone || null,
        document: orderData.customer.document.replace(/\D/g, ''),
        country: 'BR',
      },
      products: orderData.items.map(item => ({
        id: item.id || `prod-${Date.now()}`,
        name: item.name,
        planId: null,
        planName: null,
        quantity: item.quantity,
        priceInCents: item.unitPrice,
      })),
      trackingParameters: {
        src: null,
        sck: null,
        utm_source: orderData.utmParams?.utm_source || null,
        utm_campaign: orderData.utmParams?.utm_campaign || null,
        utm_medium: orderData.utmParams?.utm_medium || null,
        utm_content: orderData.utmParams?.utm_content || null,
        utm_term: orderData.utmParams?.utm_term || null,
      },
      commission: {
        totalPriceInCents: orderData.amount,
        gatewayFeeInCents: gatewayFee,
        userCommissionInCents: userCommission,
      },
      isTest: orderData.isTest || false,
    };

    console.log("📤 Enviando para UTMify:", JSON.stringify(utmifyPayload, null, 2));

    // Send to UTMify API
    const response = await fetch(UTMIFY_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-token': config.api_token,
      },
      body: JSON.stringify(utmifyPayload),
    });

    const responseText = await response.text();
    console.log("📥 Resposta UTMify (status:", response.status, "):", responseText);

    if (!response.ok) {
      console.error("❌ Erro UTMify:", response.status, responseText);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `UTMify respondeu com status ${response.status}`,
          details: responseText 
        }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let responseData;
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = { raw: responseText };
    }

    console.log("✅ Pedido enviado para UTMify com sucesso");

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Pedido enviado para UTMify",
        orderId: orderData.orderId,
        status: orderData.status,
        response: responseData
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error("❌ Erro ao processar UTMify:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : "Erro desconhecido" 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
