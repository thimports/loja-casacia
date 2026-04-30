import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Product } from "@/data/products";
import { trackAddToCart, generateEventId } from "@/lib/facebook-pixel";
import { trackServerAddToCart } from "@/lib/facebook-conversions";

// Cart context - ensures proper provider wrapping

export interface CartItem {
  product: Product;
  quantity: number;
  size?: string;
}

// Interface para dados do checkout
export interface CheckoutCartData {
  items: {
    productId: string;
    name: string;
    price: number;
    originalPrice: number;
    quantity: number;
    image: string;
    checkoutUrl?: string;
  }[];
  summary: {
    subtotal: number;
    totalItems: number;
    totalDiscount: number;
  };
}

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: Product, quantity?: number, size?: string) => void;
  removeFromCart: (productId: string, size?: string) => void;
  updateQuantity: (productId: string, quantity: number, size?: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  totalOriginalPrice: number;
  totalDiscount: number;
  getCartForCheckout: () => CheckoutCartData;
  redirectToCheckout: (checkoutBaseUrl?: string) => void;
}

// Create context with undefined as initial value
const CartContext = createContext<CartContextType | undefined>(undefined);

// Storage key for persisting cart
const CART_STORAGE_KEY = "amale-cart";

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);
        setItems(parsed);
      } catch (e) {
        console.error("Failed to parse cart from localStorage", e);
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  const addToCart = (product: Product, quantity = 1, size?: string) => {
    setItems((prev) => {
      // Check for existing item with same product AND same size
      const existingItem = prev.find((item) => item.product.id === product.id && item.size === size);
      if (existingItem) {
        return prev.map((item) =>
          item.product.id === product.id && item.size === size
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity, size }];
    });
    
    // Generate unique event ID for deduplication
    const eventId = generateEventId();
    
    // Meta Pixel - AddToCart (client-side)
    trackAddToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity,
    }, eventId);
    
    // Facebook Conversions API - AddToCart (server-side)
    trackServerAddToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity,
    }, eventId);
    
    openCart();
  };

  const removeFromCart = (productId: string, size?: string) => {
    setItems((prev) => prev.filter((item) => !(item.product.id === productId && item.size === size)));
  };

  const updateQuantity = (productId: string, quantity: number, size?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, size);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId && item.size === size ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  
  const totalPrice = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const totalOriginalPrice = items.reduce(
    (sum, item) => sum + item.product.originalPrice * item.quantity,
    0
  );

  const totalDiscount = totalOriginalPrice - totalPrice;

  // Função para obter dados do carrinho formatados para checkout
  const getCartForCheckout = (): CheckoutCartData => {
    return {
      items: items.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        originalPrice: item.product.originalPrice,
        quantity: item.quantity,
        image: item.product.image,
        checkoutUrl: item.product.checkoutUrl,
      })),
      summary: {
        subtotal: totalPrice,
        totalItems,
        totalDiscount,
      },
    };
  };

  // Função para redirecionar para checkout externo
  const redirectToCheckout = (checkoutBaseUrl?: string) => {
    const cartData = getCartForCheckout();
    
    // Se há apenas um produto e ele tem checkoutUrl próprio, usa ele
    if (items.length === 1 && items[0].product.checkoutUrl) {
      const url = new URL(items[0].product.checkoutUrl);
      url.searchParams.set("quantity", items[0].quantity.toString());
      window.location.href = url.toString();
      return;
    }

    // Se tem URL base de checkout, envia todos os dados
    if (checkoutBaseUrl) {
      const url = new URL(checkoutBaseUrl);
      url.searchParams.set("cart", btoa(JSON.stringify(cartData)));
      window.location.href = url.toString();
      return;
    }

    // Se cada produto tem seu próprio checkout, usa o primeiro (fallback)
    const firstWithCheckout = items.find((item) => item.product.checkoutUrl);
    if (firstWithCheckout) {
      window.location.href = firstWithCheckout.product.checkoutUrl;
      return;
    }

    console.warn("No checkout URL configured");
  };

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        totalOriginalPrice,
        totalDiscount,
        getCartForCheckout,
        redirectToCheckout,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
