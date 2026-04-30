import { Link } from "react-router-dom";
import { StoreProduct } from "@/hooks/useStoreProducts";

interface ProductCardHorizontalProps {
  product: StoreProduct;
}

export const ProductCardHorizontal = ({ product }: ProductCardHorizontalProps) => {
  const hasDiscount = product.discount > 0;
  const installmentValue = (product.price / 12).toFixed(2).replace(".", ",");

  return (
    <Link 
      to={`/produto/${product.slug}`}
      className="flex bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      {/* Image Container */}
      <div className="relative w-[120px] md:w-[140px] flex-shrink-0">
        <div className="aspect-square bg-[#f5f5f5]">
          <img 
            src={product.image} 
            alt={product.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
        {hasDiscount && (
          <div className="absolute top-2 left-2 bg-[#D4A855] text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded-full">
            ↓{product.discount}%
          </div>
        )}
      </div>

      {/* Info Container */}
      <div className="flex flex-col justify-center p-3 md:p-4 flex-1 min-w-0">
        <h3 className="text-[#1a1a1a] text-sm md:text-base font-medium line-clamp-2 mb-2">
          {product.name}
        </h3>
        
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-[#1a1a1a] text-base md:text-lg font-bold">
            R$ {product.price.toFixed(2).replace(".", ",")}
          </span>
          {hasDiscount && (
            <span className="text-[#999] text-xs md:text-sm line-through">
              R$ {product.originalPrice.toFixed(2).replace(".", ",")}
            </span>
          )}
        </div>

        <p className="text-[#666] text-[11px] md:text-xs">
          em até <span className="font-semibold">12x</span> de{" "}
          <span className="text-[#D4A855] font-semibold">R$ {installmentValue}</span>
        </p>
      </div>
    </Link>
  );
};
