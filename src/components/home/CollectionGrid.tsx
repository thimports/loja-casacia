import { SectionHeader } from "./SectionHeader";
import { ProductCardVertical } from "./ProductCardVertical";
import { StoreProduct } from "@/hooks/useStoreProducts";

interface CollectionGridProps {
  products: StoreProduct[];
  title: string;
  href?: string;
}

export const CollectionGrid = ({ 
  products, 
  title,
  href = "/colecao"
}: CollectionGridProps) => {
  if (products.length === 0) return null;

  return (
    <section className="py-6 md:py-10 px-4 md:container md:mx-auto">
      <SectionHeader title={title} href={href} />
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
        {products.slice(0, 10).map((product) => (
          <ProductCardVertical key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};
