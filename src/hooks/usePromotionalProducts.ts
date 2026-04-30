import { useMemo } from 'react';
import { products, Product } from '@/data/products';
import { useProductPopularity } from './useProductPopularity';

export function usePromotionalProducts() {
  const { sortedByPopularity } = useProductPopularity(products);

  const productsWithPromoDiscount = useMemo(() => {
    return sortedByPopularity.map((product, index) => {
      if (index < 30 && product.discount !== 70) {
        const newPrice = Math.round(product.originalPrice * 0.3 * 100) / 100;
        const installmentValue = Math.round((newPrice / product.installments.count) * 100) / 100;
        return {
          ...product,
          discount: 70,
          price: newPrice,
          installments: { ...product.installments, value: installmentValue },
        };
      }
      return product;
    });
  }, [sortedByPopularity]);

  const getPromotionalProduct = (slug: string): Product | undefined => {
    return productsWithPromoDiscount.find(p => p.slug === slug);
  };

  return {
    products: productsWithPromoDiscount,
    getPromotionalProduct,
  };
}
