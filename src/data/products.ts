export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  originalPrice: number;
  price: number;
  discount: number;
  installments: { count: number; value: number };
  image: string;
  images: string[];
  description: string;
  composition?: string;
  care?: string[];
  items: string[];
  category: "utensilios" | "cozinha" | "casa" | "decoracao";
  featured?: boolean;
  rating?: number;
  reviewCount?: number;
  checkoutUrl?: string;
}

// Produtos serão importados posteriormente
export const products: Product[] = [];
