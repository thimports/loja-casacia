import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// === CORS HEADERS ===
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// === CONFIGURATION ===
const PAYOUTBR_API_URL = "https://api.payoutbr.com.br/v1";

// === TYPES ===
interface Customer {
  name: string;
  email: string;
  document: string;
  phone?: string;
}

interface BillingAddress {
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  complement?: string;
}

interface CardData {
  number: string;
  holderName: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  installments: number;
}

interface UtmParams {
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  utm_term?: string | null;
}

interface PaymentRequest {
  orderId: string;
  amount: number;
  currency: string;
  paymentMethod: 'pix' | 'credit_card';
  customer: Customer;
  billingAddress: BillingAddress;
  cardData?: CardData;
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    unitPrice: number;
  }>;
  metadata?: Record<string, unknown>;
  utmParams?: UtmParams;
}

// === PAYOUTBR TYPES ===
interface PayoutBRResponse {
  id: string;
  status: string;
  pix?: {
    qrcode: string;
    expirationDate: string;
  };
  card?: {
    lastDigits: string;
    brand: string;
  };
  refusedReason?: {
    acquirerCode: string;
    description: string;
    antifraud: boolean;
  };
  error?: {
    message: string;
    code: string;
  };
}

// === VALIDATORS ===
function validateRequest(data: PaymentRequest): { valid: boolean; error?: string } {
  if (!data.orderId) return { valid: false, error: "orderId é obrigatório" };
  if (!data.amount || data.amount <= 0) return { valid: false, error: "amount inválido" };
  if (!data.paymentMethod) return { valid: false, error: "paymentMethod é obrigatório" };
  if (!data.customer?.name) return { valid: false, error: "customer.name é obrigatório" };
  if (!data.customer?.email) return { valid: false, error: "customer.email é obrigatório" };
  if (!data.customer?.document) return { valid: false, error: "customer.document é obrigatório" };
  
  if (data.paymentMethod === 'credit_card') {
    if (!data.cardData) return { valid: false, error: "cardData é obrigatório para cartão" };
    if (!data.cardData.number) return { valid: false, error: "cardData.number é obrigatório" };
    if (!data.cardData.holderName) return { valid: false, error: "cardData.holderName é obrigatório" };
    if (!data.cardData.cvv) return { valid: false, error: "cardData.cvv é obrigatório" };
  }
  
  return { valid: true };
}

// === PAYOUTBR CLIENT ===
class PayoutBRClient {
  private secretKey: string;
  
  constructor(secretKey: string) {
    this.secretKey = secretKey;
  }
  
  private getAuthHeader(): string {
    const credentials = `${this.secretKey}:x`;
    const encoded = btoa(credentials);
    return `Basic ${encoded}`;
  }
  
  async createTransaction(payload: Record<string, unknown>): Promise<PayoutBRResponse> {
    console.log("📤 Enviando para PayoutBR:", JSON.stringify(payload, null, 2));
    
    const response = await fetch(`${PAYOUTBR_API_URL}/transactions`, {
      method: 'POST',
      headers: {
        'Authorization': this.getAuthHeader(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    
    const responseText = await response.text();
    console.log("📥 Resposta PayoutBR (status:", response.status, "):", responseText);
    
    if (!response.ok) {
      let errorMessage = `Erro ${response.status}`;
      try {
        const errorData = JSON.parse(responseText);
        errorMessage = errorData.message || errorData.error?.message || errorMessage;
      } catch {
        errorMessage = responseText || errorMessage;
      }
      console.error("❌ Erro PayoutBR:", errorMessage);
      throw new Error(errorMessage);
    }
    
    return JSON.parse(responseText);
  }
}

// === USE CASES ===
async function processPixPaymentPayoutBR(
  client: PayoutBRClient,
  data: PaymentRequest,
  webhookUrl: string
): Promise<{ success: boolean; data?: PayoutBRResponse; error?: string }> {
  try {
    const document = data.customer.document.replace(/\D/g, '');
    const documentType = document.length === 11 ? "cpf" : "cnpj";
    
    // Expiration date: 30 minutes from now
    const expirationDate = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    
    const payload: Record<string, unknown> = {
      amount: data.amount,
      paymentMethod: "pix",
      customer: {
        name: data.customer.name,
        email: data.customer.email,
        document: {
          type: documentType,
          number: document,
        },
        phone: data.customer.phone ? data.customer.phone.replace(/\D/g, '') : undefined,
      },
      pix: {
        expirationDate: expirationDate,
      },
      items: data.items.map(item => ({
        title: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        tangible: true,
      })),
      postbackUrl: webhookUrl,
      metadata: data.orderId,
    };
    
    // Remove undefined phone
    if (!(payload.customer as Record<string, unknown>).phone) {
      delete (payload.customer as Record<string, unknown>).phone;
    }
    
    const response = await client.createTransaction(payload);
    return { success: true, data: response };
  } catch (error) {
    console.error("❌ Erro ao processar PIX PayoutBR:", error);
    return { success: false, error: error instanceof Error ? error.message : "Erro desconhecido" };
  }
}

async function processCreditCardPayment(
  client: PayoutBRClient,
  data: PaymentRequest,
  webhookUrl: string
): Promise<{ success: boolean; data?: PayoutBRResponse; error?: string }> {
  try {
    if (!data.cardData) {
      throw new Error("Dados do cartão não fornecidos");
    }
    
    const payload: Record<string, unknown> = {
      amount: data.amount,
      paymentMethod: "credit_card",
      installments: data.cardData.installments || 1,
      card: {
        number: data.cardData.number.replace(/\D/g, ''),
        holderName: data.cardData.holderName,
        expirationMonth: parseInt(data.cardData.expiryMonth, 10),
        expirationYear: parseInt(
          data.cardData.expiryYear.length === 2 
            ? `20${data.cardData.expiryYear}` 
            : data.cardData.expiryYear, 
          10
        ),
        cvv: data.cardData.cvv,
      },
      customer: {
        name: data.customer.name,
        email: data.customer.email,
        document: {
          type: data.customer.document.replace(/\D/g, '').length === 11 ? "cpf" : "cnpj",
          number: data.customer.document.replace(/\D/g, ''),
        },
        phone: data.customer.phone ? data.customer.phone.replace(/\D/g, '') : undefined,
      },
      billing: {
        address: {
          street: data.billingAddress.street,
          number: data.billingAddress.number,
          neighborhood: data.billingAddress.neighborhood,
          city: data.billingAddress.city,
          state: data.billingAddress.state,
          zipCode: data.billingAddress.zipCode.replace(/\D/g, ''),
          country: data.billingAddress.country || "BR",
          complement: data.billingAddress.complement || undefined,
        },
      },
      items: data.items.map(item => ({
        title: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        tangible: true,
      })),
      postbackUrl: webhookUrl,
      metadata: data.orderId,
    };
    
    // Remove campos undefined
    if (!payload.customer || !(payload.customer as Record<string, unknown>).phone) {
      delete (payload.customer as Record<string, unknown>).phone;
    }
    
    const billing = payload.billing as Record<string, unknown>;
    const address = billing?.address as Record<string, unknown>;
    if (address && !address.complement) {
      delete address.complement;
    }
    
    const response = await client.createTransaction(payload);
    return { success: true, data: response };
  } catch (error) {
    console.error("❌ Erro ao processar cartão:", error);
    return { success: false, error: error instanceof Error ? error.message : "Erro desconhecido" };
  }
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
      phone?: string;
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
        console.log(`✅ UTMify: pedido ${orderData.orderId} enviado com sucesso`);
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

// Mapeia status para nosso banco
function mapPaymentStatus(status: string | undefined): string {
  const statusMap: Record<string, string> = {
    'paid': 'paid',
    'pending': 'pending',
    'processing': 'processing',
    'refused': 'failed',
    'refunded': 'cancelled',
    'chargedback': 'cancelled',
    'analyzing': 'processing',
    'pending_refund': 'processing',
    'waiting_payment': 'pending',
  };
  return statusMap[status || ''] || 'pending';
}

// === REPOSITORY ===
async function saveTransaction(
  supabaseClient: any,
  data: PaymentRequest,
  response: PayoutBRResponse | null,
  error: string | null
) {
  const transaction = {
    order_id: data.orderId,
    external_id: response?.id || null,
    amount: data.amount,
    payment_method: data.paymentMethod,
    status: error ? 'failed' : mapPaymentStatus(response?.status),
    pix_code: response?.pix?.qrcode || null,
    pix_qr_code: null, // PayoutBR doesn't return base64 QR
    card_last_digits: response?.card?.lastDigits || (data.cardData?.number ? data.cardData.number.slice(-4) : null),
    card_brand: response?.card?.brand || null,
    installments: data.cardData?.installments || 1,
    customer_name: data.customer.name,
    customer_email: data.customer.email,
    customer_document: data.customer.document,
    customer_phone: data.customer.phone || null,
    billing_address: data.billingAddress,
    error_message: error,
    metadata: {
      ...(data.metadata || {}),
      items: data.items,
      gateway: 'payoutbr',
    },
    utm_source: data.utmParams?.utm_source || null,
    utm_medium: data.utmParams?.utm_medium || null,
    utm_campaign: data.utmParams?.utm_campaign || null,
    utm_content: data.utmParams?.utm_content || null,
    utm_term: data.utmParams?.utm_term || null,
  };
  
  const { data: saved, error: dbError } = await supabaseClient
    .from('transactions')
    .insert(transaction)
    .select()
    .single();
  
  if (dbError) {
    console.error("❌ Erro ao salvar transação:", dbError);
  } else {
    console.log("✅ Transação salva:", saved?.id);
  }
  
  return saved;
}

// === MAIN HANDLER ===
serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get secrets
    const PAYOUTBR_SECRET_KEY = Deno.env.get('PAYOUTBR_SECRET_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY');

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      console.error("❌ Variáveis Supabase não configuradas");
      return new Response(
        JSON.stringify({ success: false, error: "Configuração do servidor incompleta" }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Webhook URL for postback
    const webhookUrl = `${SUPABASE_URL}/functions/v1/payment-webhook`;
    console.log("🔗 Webhook URL:", webhookUrl);

    // Initialize Supabase
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Parse and validate request
    const payload: PaymentRequest = await req.json();
    console.log("📤 Processando pagamento:", JSON.stringify(payload, null, 2));
    
    const validation = validateRequest(payload);
    if (!validation.valid) {
      console.error("❌ Validação falhou:", validation.error);
      return new Response(
        JSON.stringify({ success: false, error: validation.error }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check PayoutBR key
    if (!PAYOUTBR_SECRET_KEY) {
      console.error("❌ PAYOUTBR_SECRET_KEY não configurada");
      return new Response(
        JSON.stringify({ success: false, error: "Chave de API PayoutBR não configurada" }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const payoutClient = new PayoutBRClient(PAYOUTBR_SECRET_KEY);

    // Process payment based on method
    if (payload.paymentMethod === 'pix') {
      // Use PayoutBR for PIX
      const result = await processPixPaymentPayoutBR(payoutClient, payload, webhookUrl);

      // Save transaction
      await saveTransaction(supabase, payload, result.data || null, result.error || null);

      if (!result.success) {
        console.error("❌ Falha no PIX PayoutBR:", result.error);
        return new Response(
          JSON.stringify({ success: false, error: result.error }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Format success response
      const response = {
        success: true,
        transactionId: result.data!.id,
        status: result.data!.status,
        pixCode: result.data!.pix?.qrcode,
        expiresAt: result.data!.pix?.expirationDate,
      };

      console.log("✅ PIX PayoutBR processado:", JSON.stringify(response, null, 2));

      // Trigger webhook for order created (PIX pending)
      triggerWebhook(SUPABASE_URL, SUPABASE_ANON_KEY || SUPABASE_SERVICE_ROLE_KEY, 'order.created', {
        orderId: payload.orderId,
        amount: payload.amount,
        customer: {
          name: payload.customer.name,
          email: payload.customer.email,
          phone: payload.customer.phone,
        },
        items: payload.items.map(i => ({ name: i.name, quantity: i.quantity, unitPrice: i.unitPrice })),
        paymentMethod: 'pix',
        status: 'pending',
        transactionId: result.data!.id,
        createdAt: new Date().toISOString(),
      }).catch(err => console.error("Erro ao disparar webhook:", err));

      // Send to UTMify (PIX pending = waiting_payment)
      triggerUtmify(SUPABASE_URL, SUPABASE_ANON_KEY || SUPABASE_SERVICE_ROLE_KEY, {
        orderId: payload.orderId,
        amount: payload.amount,
        paymentMethod: 'pix',
        status: 'waiting_payment',
        customer: {
          name: payload.customer.name,
          email: payload.customer.email,
          phone: payload.customer.phone,
          document: payload.customer.document,
        },
        items: payload.items.map(i => ({ id: i.id, name: i.name, quantity: i.quantity, unitPrice: i.unitPrice })),
        utmParams: payload.utmParams,
        createdAt: new Date().toISOString(),
      }).catch(err => console.error("Erro ao enviar para UTMify:", err));

      return new Response(
        JSON.stringify(response),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );

    } else if (payload.paymentMethod === 'credit_card') {
      // Use PayoutBR for credit card
      const result = await processCreditCardPayment(payoutClient, payload, webhookUrl);

      // Save transaction
      await saveTransaction(supabase, payload, result.data || null, result.error || null);

      if (!result.success) {
        console.error("❌ Falha no cartão:", result.error);
        return new Response(
          JSON.stringify({ success: false, error: result.error }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Check if payment was refused
      if (result.data!.status === 'refused') {
        const refusedMessage = result.data!.refusedReason?.description 
          || "Pagamento não autorizado. Tente outro cartão.";
        
        console.log("⚠️ Pagamento recusado:", refusedMessage);
        
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: refusedMessage,
            transactionId: result.data!.id,
            status: 'refused'
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Format success response
      const response = {
        success: true,
        transactionId: result.data!.id,
        status: result.data!.status,
        cardLastDigits: result.data!.card?.lastDigits,
        cardBrand: result.data!.card?.brand,
      };

      console.log("✅ Cartão processado:", JSON.stringify(response, null, 2));

      // Prepare webhook data
      const webhookData = {
        orderId: payload.orderId,
        amount: payload.amount,
        customer: {
          name: payload.customer.name,
          email: payload.customer.email,
          phone: payload.customer.phone,
        },
        items: payload.items.map(i => ({ name: i.name, quantity: i.quantity, unitPrice: i.unitPrice })),
        paymentMethod: 'credit_card',
        transactionId: result.data!.id,
        cardLastDigits: result.data!.card?.lastDigits,
        cardBrand: result.data!.card?.brand,
        createdAt: new Date().toISOString(),
      };

      // Trigger webhooks for order created and paid (card is immediate)
      const isPaid = result.data!.status === 'paid';
      
      triggerWebhook(SUPABASE_URL, SUPABASE_ANON_KEY || SUPABASE_SERVICE_ROLE_KEY, 'order.created', {
        ...webhookData,
        status: isPaid ? 'paid' : result.data!.status,
      }).catch(err => console.error("Erro ao disparar webhook order.created:", err));

      if (isPaid) {
        triggerWebhook(SUPABASE_URL, SUPABASE_ANON_KEY || SUPABASE_SERVICE_ROLE_KEY, 'order.paid', {
          ...webhookData,
          status: 'paid',
          paidAt: new Date().toISOString(),
        }).catch(err => console.error("Erro ao disparar webhook order.paid:", err));

        // Send to UTMify (Card approved = paid immediately)
        triggerUtmify(SUPABASE_URL, SUPABASE_ANON_KEY || SUPABASE_SERVICE_ROLE_KEY, {
          orderId: payload.orderId,
          amount: payload.amount,
          paymentMethod: 'credit_card',
          status: 'paid',
          customer: {
            name: payload.customer.name,
            email: payload.customer.email,
            phone: payload.customer.phone,
            document: payload.customer.document,
          },
          items: payload.items.map(i => ({ id: i.id, name: i.name, quantity: i.quantity, unitPrice: i.unitPrice })),
          utmParams: payload.utmParams,
          createdAt: new Date().toISOString(),
          approvedDate: new Date().toISOString(),
        }).catch(err => console.error("Erro ao enviar para UTMify:", err));
      }

      return new Response(
        JSON.stringify(response),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: false, error: "Método de pagamento inválido" }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error("❌ Erro crítico no processamento:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : "Erro interno do servidor" 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
