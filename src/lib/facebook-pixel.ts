// Declaração de tipos para o fbq
declare global {
  interface Window {
    fbq: (...args: unknown[]) => void;
  }
}

// Generate unique event ID for deduplication
export const generateEventId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const trackPageView = (eventId?: string) => {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'PageView', {}, { eventID: eventId });
  }
};

export const trackViewContent = (product: {
  id: string;
  name: string;
  price: number;
  category?: string;
}, eventId?: string) => {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'ViewContent', {
      content_ids: [product.id],
      content_name: product.name,
      content_type: 'product',
      content_category: product.category || 'product',
      value: product.price,
      currency: 'BRL',
    }, { eventID: eventId });
  }
};

export const trackAddToCart = (product: {
  id: string;
  name: string;
  price: number;
  quantity: number;
}, eventId?: string) => {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'AddToCart', {
      content_ids: [product.id],
      content_name: product.name,
      content_type: 'product',
      value: product.price * product.quantity,
      currency: 'BRL',
    }, { eventID: eventId });
  }
};

export const trackInitiateCheckout = (data: {
  totalValue: number;
  totalItems: number;
  productIds: string[];
}, eventId?: string) => {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'InitiateCheckout', {
      content_ids: data.productIds,
      content_type: 'product',
      num_items: data.totalItems,
      value: data.totalValue,
      currency: 'BRL',
    }, { eventID: eventId });
  }
};

export const trackPurchase = (data: {
  orderId: string;
  totalValue: number;
  productIds: string[];
  totalItems: number;
}, eventId?: string) => {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'Purchase', {
      content_ids: data.productIds,
      content_type: 'product',
      num_items: data.totalItems,
      value: data.totalValue,
      currency: 'BRL',
      order_id: data.orderId,
    }, { eventID: eventId });
  }
};
