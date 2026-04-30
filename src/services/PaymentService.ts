import { CustomerData, AddressData, ShippingOption, PaymentMethod } from "@/contexts/CheckoutContext";
import { supabase } from "@/integrations/supabase/client";
import { CartItem } from "@/contexts/CartContext";

export interface OrderTotals {
  subtotal: number;
  shipping: number;
  discount: number;
  couponDiscount: number;
  total: number;
}

export interface Order {
  id: string;
  customer: CustomerData;
  address: AddressData;
  items: {
    productId: string;
    name: string;
    price: number;
    originalPrice: number;
    quantity: number;
    image: string;
  }[];
  shipping: {
    option: ShippingOption;
    cost: number;
    estimatedDays: string;
  };
  paymentMethod: PaymentMethod;
  totals: OrderTotals;
  status: "pending" | "processing" | "paid" | "shipped" | "delivered" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

export interface CardData {
  number: string;
  holderName: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  installments: number;
  totalWithInterest: number; // valor total com juros em centavos
}

export interface PaymentPayload {
  orderId: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  customer: {
    name: string;
    email: string;
    document: string;
    phone: string;
  };
  billingAddress: {
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  items: {
    id: string;
    name: string;
    quantity: number;
    unitPrice: number;
  }[];
  cardData?: CardData;
  metadata?: Record<string, string>;
  utmParams?: {
    utm_source?: string | null;
    utm_medium?: string | null;
    utm_campaign?: string | null;
    utm_content?: string | null;
    utm_term?: string | null;
  };
}

export interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  status?: string;
  pixCode?: string;
  pixQrCode?: string;
  errorMessage?: string;
}

// Gera um ID único para o pedido
const generateOrderId = (): string => {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 8);
  return `ORD-${timestamp}-${randomPart}`.toUpperCase();
};

// Cria um pedido a partir dos dados do checkout
export const createOrder = (
  customer: CustomerData,
  address: AddressData,
  cartItems: CartItem[],
  shipping: { option: ShippingOption; cost: number; estimatedDays: string },
  paymentMethod: PaymentMethod,
  totals: OrderTotals
): Order => {
  return {
    id: generateOrderId(),
    customer,
    address,
    items: cartItems.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      price: item.product.price,
      originalPrice: item.product.originalPrice,
      quantity: item.quantity,
      image: item.product.image,
    })),
    shipping,
    paymentMethod,
    totals,
    status: "pending",
    createdAt: new Date(),
    updatedAt: new Date(),
  };
};

// Get UTM params from sessionStorage
const getUtmParams = () => {
  const storedUtms = sessionStorage.getItem('utm_params');
  const parsed = storedUtms ? JSON.parse(storedUtms) : {};
  
  // Also check current URL
  const urlParams = new URLSearchParams(window.location.search);
  
  return {
    utm_source: urlParams.get('utm_source') || parsed.utm_source || null,
    utm_medium: urlParams.get('utm_medium') || parsed.utm_medium || null,
    utm_campaign: urlParams.get('utm_campaign') || parsed.utm_campaign || null,
    utm_content: urlParams.get('utm_content') || parsed.utm_content || null,
    utm_term: urlParams.get('utm_term') || parsed.utm_term || null,
  };
};

// Prepara o payload para o gateway de pagamento
export const preparePayment = (order: Order, cardData?: CardData): PaymentPayload => {
  // Usa o valor com juros se disponível (cartão de crédito), senão usa o total original
  const amount = cardData?.totalWithInterest || Math.round(order.totals.total * 100);
  
  return {
    orderId: order.id,
    amount, // Valor em centavos (já com juros se aplicável)
    currency: "BRL",
    paymentMethod: order.paymentMethod,
    customer: {
      name: `${order.customer.firstName} ${order.customer.lastName}`.trim(),
      email: order.customer.email,
      document: order.customer.cpf.replace(/\D/g, ""),
      phone: order.customer.phone.replace(/\D/g, ""),
    },
    billingAddress: {
      street: order.address.street,
      number: order.address.number,
      complement: order.address.complement || undefined,
      neighborhood: order.address.neighborhood,
      city: order.address.city,
      state: order.address.state,
      zipCode: order.address.cep.replace(/\D/g, ""),
      country: "BR",
    },
    items: order.items.map((item) => ({
      id: item.productId,
      name: item.name,
      quantity: item.quantity,
      unitPrice: Math.round(item.price * 100),
    })),
    metadata: {
      source: "amale-checkout",
      version: "1.0.0",
    },
    utmParams: getUtmParams(),
  };
};

// Envia o pagamento para a Edge Function segura
export const sendToGateway = async (payload: PaymentPayload): Promise<PaymentResponse> => {
  console.log("📤 Enviando para Edge Function:", payload);
  
  try {
    const { data, error } = await supabase.functions.invoke('process-payment', {
      body: payload,
    });

    // Log completo para debug
    console.log("📥 Resposta da Edge Function:", { data, error });

    // O Supabase SDK pode retornar erro E dados simultaneamente
    // quando a edge function retorna 4xx com um body JSON
    if (error) {
      console.error("❌ Erro na Edge Function:", error);
      // Priorizar mensagem do gateway (data.error) sobre erro do SDK
      const errorMessage = data?.error || error.message || "Erro ao processar pagamento";
      return {
        success: false,
        errorMessage,
        transactionId: data?.transactionId,
        status: data?.status,
      };
    }

    // Verifica se a resposta indica falha (ex: pagamento recusado)
    if (!data.success) {
      return {
        success: false,
        errorMessage: data.error || "Erro no processamento do pagamento",
        transactionId: data.transactionId,
        status: data.status,
      };
    }

    return {
      success: true,
      transactionId: data.transactionId,
      status: data.status,
      pixCode: data.pixCode,
      pixQrCode: data.pixQrCode,
    };
  } catch (error) {
    console.error("❌ Erro de conexão:", error);
    return {
      success: false,
      errorMessage: "Erro de conexão com o servidor de pagamento. Tente novamente.",
    };
  }
};

// Handler para webhooks do gateway (servidor)
export const handleWebhook = (data: unknown): { orderId: string; status: string } | null => {
  // Esta função seria usada no backend para processar
  // notificações de pagamento do gateway
  console.log("📥 Webhook recebido:", data);
  
  // Implementar lógica de parsing baseada no gateway usado
  return null;
};

// Salva o pedido localmente (fallback enquanto não há backend)
export const saveOrderLocally = (order: Order): void => {
  const orders = JSON.parse(localStorage.getItem("amale-orders") || "[]");
  orders.push(order);
  localStorage.setItem("amale-orders", JSON.stringify(orders));
};

// Recupera pedidos salvos localmente
export const getLocalOrders = (): Order[] => {
  return JSON.parse(localStorage.getItem("amale-orders") || "[]");
};
