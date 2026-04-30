import { SectionHeader } from "./SectionHeader";
import { ProductCardHorizontal } from "./ProductCardHorizontal";
import { StoreProduct } from "@/hooks/useStoreProducts";

interface OffersSectionProps {
  products: StoreProduct[];
  title?: string;
}

export const OffersSection = ({ 
  products, 
  title = "Ofertas da Semana" 
}: OffersSectionProps) => {
  if (products.length === 0) return null;

  return (
    <section className="py-6 md:py-10 px-4 md:container md:mx-auto">
      <SectionHeader title={title} href="/colecao" />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        {products.slice(0, 6).map((product) => (
          <ProductCardHorizontal key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};
