import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-webhook-secret',
};

// === TYPES ===
// PayoutBR webhook format
interface PayoutBRWebhook {
  id: string;
  event: string;
  data: {
    id: string;
    status: string;
    amount: number;
    payment_method: string;
    metadata?: {
      order_id?: string;
    };
    paid_at?: string;
    error?: {
      message: string;
      code: string;
    };
  };
}

// Payevo webhook format
interface PayevoWebhook {
  id: string;
  event?: string;
  status: string;
  amount?: number;
  externalReference?: string;
  paidAt?: string;
  error?: {
    message: string;
    code: string;
  };
}

// === UTMIFY TRIGGER ===
async function triggerUtmify(
  supabaseUrl: string,
  supabaseKey: string,
  orderData: {
    orderId: string;
    amount: number;
    paymentMethod: 'pix' | 'credit_card';
    status: 'waiting_payment' | 'paid';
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
      unitPrice: number;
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
  }
): Promise<void> {
  try {
    console.log(`📤 Enviando para UTMify: ${orderData.orderId} (${orderData.status})`);
    
    const response = await fetch(`${supabaseUrl}/functions/v1/utmify-send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseKey}`,
      },
      body: JSON.stringify(orderData),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.skipped) {
        console.log(`⚠️ UTMify ignorado: ${data.reason}`);
      } else {
        console.log(`✅ UTMify: pedido ${orderData.orderId} atualizado com sucesso`);
      }
    } else {
      const errorText = await response.text();
      console.error(`❌ Erro ao enviar para UTMify:`, errorText);
    }
  } catch (err) {
    console.error(`❌ Erro ao chamar utmify-send:`, err);
  }
}

// === WEBHOOK TRIGGER ===
async function triggerWebhook(
  supabaseUrl: string,
  supabaseKey: string,
  eventType: string,
  data: Record<string, unknown>
): Promise<void> {
  try {
    console.log(`📤 Disparando webhook: ${eventType}`);
    
    const response = await fetch(`${supabaseUrl}/functions/v1/webhook-send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseKey}`,
      },
      body: JSON.stringify({ event_type: eventType, data }),
    });

    if (response.ok) {
      console.log(`✅ Webhook ${eventType} disparado com sucesso`);
    } else {
      const errorText = await response.text();
      console.error(`❌ Erro ao disparar webhook ${eventType}:`, errorText);
    }
  } catch (err) {
    console.error(`❌ Erro ao chamar webhook-send:`, err);
  }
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
    const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY');
    
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      console.error("❌ Variáveis de ambiente não configuradas");
      return new Response(
        JSON.stringify({ success: false, error: "Configuração inválida" }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const webhookKey = SUPABASE_ANON_KEY || SUPABASE_SERVICE_ROLE_KEY;
    
    // Parse webhook payload
    const rawPayload = await req.json();
    console.log("📥 Webhook recebido:", JSON.stringify(rawPayload, null, 2));

    // Detect gateway based on payload structure
    const isPayevo = 'externalReference' in rawPayload || (rawPayload.status && !rawPayload.event);
    
    if (isPayevo) {
      // Handle Payevo webhook
      return await handlePayevoWebhook(supabase, rawPayload as PayevoWebhook, SUPABASE_URL, webhookKey);
    } else {
      // Handle PayoutBR webhook
      return await handlePayoutBRWebhook(supabase, rawPayload as PayoutBRWebhook, SUPABASE_URL, webhookKey);
    }

  } catch (error) {
    console.error("❌ Erro ao processar webhook:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : "Erro desconhecido" 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// === PAYEVO WEBHOOK HANDLER ===
async function handlePayevoWebhook(
  supabase: any, 
  payload: PayevoWebhook, 
  supabaseUrl: string, 
  webhookKey: string
): Promise<Response> {
  console.log("🔵 Processando webhook Payevo");
  
  const { id, status, externalReference, paidAt, error } = payload;

  // Map Payevo status to our status
  const statusMap: Record<string, string> = {
    'PENDING': 'pending',
    'PAID': 'paid',
    'CONFIRMED': 'paid',
    'EXPIRED': 'expired',
    'CANCELLED': 'cancelled',
    'REFUNDED': 'refunded',
  };

  const mappedStatus = statusMap[status?.toUpperCase()] || status?.toLowerCase() || 'pending';
  const isPaid = mappedStatus === 'paid';

  // Update transaction in database
  const updateData: Record<string, unknown> = {
    status: mappedStatus,
    updated_at: new Date().toISOString(),
  };

  if (isPaid && paidAt) {
    updateData.paid_at = paidAt;
  } else if (isPaid) {
    updateData.paid_at = new Date().toISOString();
  }

  if (mappedStatus === 'failed' && error) {
    updateData.error_message = error.message;
  }

  // Try to find by external_id first
  let updated = null;
  let dbError = null;

  const { data: updatedById, error: idError } = await supabase
    .from('transactions')
    .update(updateData)
    .eq('external_id', id)
    .select()
    .maybeSingle();

  if (idError || !updatedById) {
    // Try by order_id (externalReference)
    if (externalReference) {
      const { data: updatedByOrder, error: orderError } = await supabase
        .from('transactions')
        .update(updateData)
        .eq('order_id', externalReference)
        .select()
        .maybeSingle();
      
      updated = updatedByOrder;
      dbError = orderError;
    }
  } else {
    updated = updatedById;
  }

  if (dbError) {
    console.error("❌ Erro ao atualizar transação Payevo:", dbError);
  } else if (updated) {
    console.log("✅ Transação Payevo atualizada:", updated.id, "->", mappedStatus);
    
    // Trigger webhook for PIX confirmed
    if (isPaid && updated.payment_method === 'pix') {
      triggerWebhook(supabaseUrl, webhookKey, 'payment.pix_confirmed', {
        orderId: updated.order_id,
        amount: updated.amount,
        customer: {
          name: updated.customer_name,
          email: updated.customer_email,
          phone: updated.customer_phone,
        },
        transactionId: updated.external_id || id,
        paymentMethod: 'pix',
        status: 'paid',
        paidAt: updateData.paid_at,
      }).catch(err => console.error("Erro ao disparar webhook:", err));
      
      // Also trigger order.paid
      triggerWebhook(supabaseUrl, webhookKey, 'order.paid', {
        orderId: updated.order_id,
        amount: updated.amount,
        customer: {
          name: updated.customer_name,
          email: updated.customer_email,
          phone: updated.customer_phone,
        },
        transactionId: updated.external_id || id,
        paymentMethod: 'pix',
        status: 'paid',
        paidAt: updateData.paid_at,
      }).catch(err => console.error("Erro ao disparar webhook order.paid:", err));

      // Send update to UTMify (PIX confirmed = paid)
      // Get items from metadata if available
      const metadata = updated.metadata as { items?: Array<{ id: string; name: string; quantity: number; unitPrice: number }> } | null;
      const items = metadata?.items || [{ id: 'unknown', name: 'Produto', quantity: 1, unitPrice: updated.amount }];
      
      triggerUtmify(supabaseUrl, webhookKey, {
        orderId: updated.order_id,
        amount: updated.amount,
        paymentMethod: 'pix',
        status: 'paid',
        customer: {
          name: updated.customer_name,
          email: updated.customer_email,
          phone: updated.customer_phone,
          document: updated.customer_document || '',
        },
        items: items,
        utmParams: {
          utm_source: updated.utm_source,
          utm_medium: updated.utm_medium,
          utm_campaign: updated.utm_campaign,
          utm_content: updated.utm_content,
          utm_term: updated.utm_term,
        },
        createdAt: updated.created_at || new Date().toISOString(),
        approvedDate: new Date().toISOString(),
      }).catch(err => console.error("Erro ao enviar para UTMify:", err));
    }
  } else {
    console.warn("⚠️ Nenhuma transação encontrada para atualizar");
  }

  return new Response(
    JSON.stringify({ success: true, message: "Webhook Payevo processado" }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

// === PAYOUTBR WEBHOOK HANDLER ===
async function handlePayoutBRWebhook(
  supabase: any, 
  payload: PayoutBRWebhook, 
  supabaseUrl: string, 
  webhookKey: string
): Promise<Response> {
  console.log("🟢 Processando webhook PayoutBR");
  
  const { event, data } = payload;
  const transactionId = data.id;
  const newStatus = data.status;

  // Map PayoutBR status to our status
  const statusMap: Record<string, string> = {
    'pending': 'pending',
    'processing': 'processing',
    'paid': 'paid',
    'approved': 'paid',
    'failed': 'failed',
    'refused': 'failed',
    'cancelled': 'cancelled',
    'expired': 'expired',
  };

  const mappedStatus = statusMap[newStatus] || newStatus;
  const isPaid = mappedStatus === 'paid';

  // Update transaction in database
  const updateData: Record<string, unknown> = {
    status: mappedStatus,
    updated_at: new Date().toISOString(),
  };

  if (isPaid && data.paid_at) {
    updateData.paid_at = data.paid_at;
  }

  if (mappedStatus === 'failed' && data.error) {
    updateData.error_message = data.error.message;
  }

  const { data: updated, error: dbError } = await supabase
    .from('transactions')
    .update(updateData)
    .eq('external_id', transactionId)
    .select()
    .maybeSingle();

  if (dbError) {
    console.error("❌ Erro ao atualizar transação:", dbError);
    
    // Try to find by order_id in metadata
    if (data.metadata?.order_id) {
      const { data: updatedByOrder, error: orderError } = await supabase
        .from('transactions')
        .update(updateData)
        .eq('order_id', data.metadata.order_id)
        .select()
        .maybeSingle();
      
      if (orderError) {
        console.error("❌ Erro ao atualizar por order_id:", orderError);
      } else if (updatedByOrder) {
        console.log("✅ Transação atualizada por order_id:", updatedByOrder.id);
        
        // Trigger webhook for PIX confirmed
        if (isPaid && updatedByOrder.payment_method === 'pix') {
          triggerWebhook(supabaseUrl, webhookKey, 'payment.pix_confirmed', {
            orderId: updatedByOrder.order_id,
            amount: updatedByOrder.amount,
            customer: {
              name: updatedByOrder.customer_name,
              email: updatedByOrder.customer_email,
              phone: updatedByOrder.customer_phone,
            },
            transactionId: updatedByOrder.external_id || transactionId,
            paymentMethod: 'pix',
            status: 'paid',
            paidAt: updateData.paid_at,
          }).catch(err => console.error("Erro ao disparar webhook:", err));
          
          triggerWebhook(supabaseUrl, webhookKey, 'order.paid', {
            orderId: updatedByOrder.order_id,
            amount: updatedByOrder.amount,
            customer: {
              name: updatedByOrder.customer_name,
              email: updatedByOrder.customer_email,
              phone: updatedByOrder.customer_phone,
            },
            transactionId: updatedByOrder.external_id || transactionId,
            paymentMethod: 'pix',
            status: 'paid',
            paidAt: updateData.paid_at,
          }).catch(err => console.error("Erro ao disparar webhook order.paid:", err));

          // Send update to UTMify
          const metadata = updatedByOrder.metadata as { items?: Array<{ id: string; name: string; quantity: number; unitPrice: number }> } | null;
          const items = metadata?.items || [{ id: 'unknown', name: 'Produto', quantity: 1, unitPrice: updatedByOrder.amount }];
          
          triggerUtmify(supabaseUrl, webhookKey, {
            orderId: updatedByOrder.order_id,
            amount: updatedByOrder.amount,
            paymentMethod: 'pix',
            status: 'paid',
            customer: {
              name: updatedByOrder.customer_name,
              email: updatedByOrder.customer_email,
              phone: updatedByOrder.customer_phone,
              document: updatedByOrder.customer_document || '',
            },
            items: items,
            utmParams: {
              utm_source: updatedByOrder.utm_source,
              utm_medium: updatedByOrder.utm_medium,
              utm_campaign: updatedByOrder.utm_campaign,
              utm_content: updatedByOrder.utm_content,
              utm_term: updatedByOrder.utm_term,
            },
            createdAt: updatedByOrder.created_at || new Date().toISOString(),
            approvedDate: new Date().toISOString(),
          }).catch(err => console.error("Erro ao enviar para UTMify:", err));
        }
      }
    }
  } else if (updated) {
    console.log("✅ Transação atualizada:", updated.id, "->", mappedStatus);
    
    // Trigger webhook for PIX confirmed
    if (isPaid && updated.payment_method === 'pix') {
      triggerWebhook(supabaseUrl, webhookKey, 'payment.pix_confirmed', {
        orderId: updated.order_id,
        amount: updated.amount,
        customer: {
          name: updated.customer_name,
          email: updated.customer_email,
          phone: updated.customer_phone,
        },
        transactionId: updated.external_id || transactionId,
        paymentMethod: 'pix',
        status: 'paid',
        paidAt: updateData.paid_at,
      }).catch(err => console.error("Erro ao disparar webhook:", err));
      
      triggerWebhook(supabaseUrl, webhookKey, 'order.paid', {
        orderId: updated.order_id,
        amount: updated.amount,
        customer: {
          name: updated.customer_name,
          email: updated.customer_email,
          phone: updated.customer_phone,
        },
        transactionId: updated.external_id || transactionId,
        paymentMethod: 'pix',
        status: 'paid',
        paidAt: updateData.paid_at,
      }).catch(err => console.error("Erro ao disparar webhook order.paid:", err));

      // Send update to UTMify
      const metadata = updated.metadata as { items?: Array<{ id: string; name: string; quantity: number; unitPrice: number }> } | null;
      const items = metadata?.items || [{ id: 'unknown', name: 'Produto', quantity: 1, unitPrice: updated.amount }];
      
      triggerUtmify(supabaseUrl, webhookKey, {
        orderId: updated.order_id,
        amount: updated.amount,
        paymentMethod: 'pix',
        status: 'paid',
        customer: {
          name: updated.customer_name,
          email: updated.customer_email,
          phone: updated.customer_phone,
          document: updated.customer_document || '',
        },
        items: items,
        utmParams: {
          utm_source: updated.utm_source,
          utm_medium: updated.utm_medium,
          utm_campaign: updated.utm_campaign,
          utm_content: updated.utm_content,
          utm_term: updated.utm_term,
        },
        createdAt: updated.created_at || new Date().toISOString(),
        approvedDate: new Date().toISOString(),
      }).catch(err => console.error("Erro ao enviar para UTMify:", err));
    }
  }

  return new Response(
    JSON.stringify({ success: true, message: "Webhook PayoutBR processado" }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}
