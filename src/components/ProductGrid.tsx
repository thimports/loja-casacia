import { ProductCard } from "./ProductCard";
import { Product } from "@/data/products";

interface ProductGridProps {
  products: Product[];
  title?: string;
  subtitle?: string;
}

export const ProductGrid = ({ products, title, subtitle }: ProductGridProps) => {
  return (
    <section className="py-6 md:py-10">
      <div className="px-4 md:container md:mx-auto">
        {(title || subtitle) && (
          <div className="mb-4 md:mb-8 md:text-center">
            {title && (
              <h2 className="text-lg md:text-2xl font-display font-semibold text-foreground">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-sm text-muted-foreground mt-1 md:mt-2">
                {subtitle}
              </p>
            )}
          </div>
        )}
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} showAddToCart={false} />
          ))}
        </div>
      </div>
    </section>
  );
};
