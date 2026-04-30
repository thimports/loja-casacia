import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import fotoDescricao from '@/assets/fotodescricao.jpeg';

export interface StoreProduct {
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
  productType?: string;
}

interface ProductImage {
  url: string;
  position: number | null;
}

interface DatabaseProduct {
  id: string;
  title: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  handle: string | null;
  vendor: string | null;
  product_type: string | null;
  tags: string[] | null;
  status: string;
  product_images: ProductImage[];
}

// Map product_type to category
function mapProductType(productType: string | null, title: string): StoreProduct['category'] {
  const text = `${productType || ''} ${title}`.toLowerCase();
  
  if (text.includes('cozinha') || text.includes('fatiador') || text.includes('escorredor') || 
      text.includes('petisqueira') || text.includes('escova') || text.includes('silicone')) {
    return 'cozinha';
  }
  if (text.includes('jardim') || text.includes('planta') || text.includes('rosa') || 
      text.includes('grama') || text.includes('vaso') || text.includes('mangueira') || 
      text.includes('solar') || text.includes('estaca')) {
    return 'casa';
  }
  if (text.includes('térmico') || text.includes('garrafa') || text.includes('kit')) {
    return 'utensilios';
  }
  if (text.includes('decoração') || text.includes('prateleira')) {
    return 'decoracao';
  }
  
  return 'casa'; // default
}

// Transform database product to store format
function transformProduct(dbProduct: DatabaseProduct): StoreProduct {
  const images = (dbProduct.product_images || [])
    .sort((a, b) => (a.position || 0) - (b.position || 0))
    .map(img => {
      // Substituir imagem específica do Shopify pela imagem local fotodescricao
      if (img.url.includes('COMPRE1LEVE2_2.svg')) {
        return fotoDescricao;
      }
      return img.url;
    });
  
  const price = dbProduct.id === "23cd769a-9ed9-4c1f-92b5-336685d6012f" ? 67.90 : (Number(dbProduct.price) || 0);
  const compareAtPrice = dbProduct.compare_at_price ? Number(dbProduct.compare_at_price) : null;
  const originalPrice = compareAtPrice || price;
  const discount = compareAtPrice && compareAtPrice > price 
    ? Math.round((1 - price / compareAtPrice) * 100) 
    : 0;

  return {
    id: dbProduct.id,
    slug: dbProduct.handle || dbProduct.id,
    name: dbProduct.title,
    brand: dbProduct.vendor || 'Amalê',
    originalPrice,
    price,
    discount,
    installments: { count: 12, value: price / 12 },
    image: images[0] || '/placeholder.svg',
    images: images.length > 0 ? images : ['/placeholder.svg'],
    description: dbProduct.description || '',
    items: [],
    category: mapProductType(dbProduct.product_type, dbProduct.title),
    productType: dbProduct.product_type || undefined,
  };
}

export function useStoreProducts() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select(`
          id,
          title,
          description,
          price,
          compare_at_price,
          handle,
          vendor,
          product_type,
          tags,
          status,
          product_images (url, position)
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (productsError) throw productsError;

      const transformed = (productsData || []).map(p => 
        transformProduct(p as unknown as DatabaseProduct)
      );

      setProducts(transformed);
      setError(null);
    } catch (err) {
      console.error('Error fetching store products:', err);
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Collections based on product data
  const PRIORITY_PRODUCT_ID = "23cd769a-9ed9-4c1f-92b5-336685d6012f";
  const offerProducts = useMemo(() => {
    const offers = products.filter(p => p.discount > 0);
    offers.sort((a, b) => {
      if (a.id === PRIORITY_PRODUCT_ID) return -1;
      if (b.id === PRIORITY_PRODUCT_ID) return 1;
      return 0;
    });
    return offers.slice(0, 6);
  }, [products]);

  const gardenProducts = useMemo(() => 
    products.filter(p => p.category === 'casa' || p.productType?.toLowerCase().includes('jardim')).slice(0, 10),
    [products]
  );

  const kitchenProducts = useMemo(() => 
    products.filter(p => p.category === 'cozinha' || p.productType?.toLowerCase().includes('cozinha')).slice(0, 4),
    [products]
  );

  // Get single product by slug
  const getProductBySlug = useCallback((slug: string): StoreProduct | undefined => {
    return products.find(p => p.slug === slug);
  }, [products]);

  return {
    products,
    isLoading,
    error,
    offerProducts,
    gardenProducts,
    kitchenProducts,
    getProductBySlug,
    refetch: fetchProducts,
  };
}

// Hook to fetch a single product by slug (for ProductPage)
export function useStoreProduct(slug: string | undefined) {
  const [product, setProduct] = useState<StoreProduct | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!slug) {
      setProduct(null);
      setIsLoading(false);
      return;
    }

    const fetchProduct = async () => {
      try {
        setIsLoading(true);
        
        const { data, error: fetchError } = await supabase
          .from('products')
          .select(`
            id,
            title,
            description,
            price,
            compare_at_price,
            handle,
            vendor,
            product_type,
            tags,
            status,
            product_images (url, position)
          `)
          .eq('handle', slug)
          .eq('status', 'active')
          .maybeSingle();

        if (fetchError) {
          // Try to find by ID as fallback
          const { data: byId, error: byIdError } = await supabase
            .from('products')
            .select(`
              id,
              title,
              description,
              price,
              compare_at_price,
              handle,
              vendor,
              product_type,
              tags,
              status,
              product_images (url, position)
            `)
            .eq('id', slug)
            .eq('status', 'active')
            .maybeSingle();

          if (byIdError) throw fetchError;
          if (byId) {
            setProduct(transformProduct(byId as unknown as DatabaseProduct));
          }
        } else if (data) {
          setProduct(transformProduct(data as unknown as DatabaseProduct));
        }
        
        setError(null);
      } catch (err) {
        console.error('Error fetching product:', err);
        setError(err as Error);
        setProduct(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  return { product, isLoading, error };
}
