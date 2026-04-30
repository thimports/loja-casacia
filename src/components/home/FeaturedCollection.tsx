import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { ProductCardVertical } from "./ProductCardVertical";
import { StoreProduct } from "@/hooks/useStoreProducts";

interface FeaturedCollectionProps {
  products: StoreProduct[];
  title: string;
  subtitle?: string;
  href?: string;
}

export const FeaturedCollection = ({ 
  products, 
  title,
  subtitle,
  href = "/colecao"
}: FeaturedCollectionProps) => {
  if (products.length === 0) return null;

  return (
    <section className="py-6 md:py-10">
      {/* Mobile Layout */}
      <div className="md:hidden">
        {/* Banner Mobile */}
        <div 
          className="px-6 py-8 text-center"
          style={{
            background: "linear-gradient(135deg, #000000 0%, #D19950 100%)"
          }}
        >
          <h2 className="text-xl font-semibold text-white mb-2">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-white/70 mb-4">
              {subtitle}
            </p>
          )}
          <Link 
            to={href}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black text-sm font-medium rounded-full hover:bg-gray-100 transition-colors"
          >
            Ver mais produtos
            <ChevronRight size={16} />
          </Link>
        </div>

        {/* Products Grid Mobile */}
        <div className="px-4 py-6">
          <div className="grid grid-cols-2 gap-3">
            {products.slice(0, 4).map((product) => (
              <ProductCardVertical key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden md:flex md:container md:mx-auto">
        {/* Banner Desktop */}
        <div 
          className="w-1/4 min-w-[280px] flex flex-col justify-center items-center px-8 py-12 rounded-l-2xl"
          style={{
            background: "linear-gradient(135deg, #000000 0%, #D19950 100%)"
          }}
        >
          <h2 className="text-2xl font-semibold text-white mb-3 text-center">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-white/70 mb-6 text-center">
              {subtitle}
            </p>
          )}
          <Link 
            to={href}
            className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black text-sm font-medium rounded-full hover:bg-gray-100 transition-colors"
          >
            Ver mais produtos
            <ChevronRight size={16} />
          </Link>
        </div>

        {/* Products Grid Desktop */}
        <div className="flex-1 pl-4">
          <div className="grid grid-cols-4 gap-4">
            {products.slice(0, 4).map((product) => (
              <div key={product.id} className="rounded-2xl overflow-hidden border border-[#D4A855]/20">
                <ProductCardVertical product={product} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
