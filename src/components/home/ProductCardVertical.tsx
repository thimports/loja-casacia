import { Link } from "react-router-dom";
import { StoreProduct } from "@/hooks/useStoreProducts";

interface ProductCardVerticalProps {
  product: StoreProduct;
}

export const ProductCardVertical = ({ product }: ProductCardVerticalProps) => {
  const hasDiscount = product.discount > 0;
  const installmentValue = (product.price / 12).toFixed(2).replace(".", ",");

  return (
    <Link 
      to={`/produto/${product.slug}`}
      className="block bg-[#f5f5f5] rounded-2xl overflow-hidden hover:shadow-md transition-shadow"
    >
      {/* Image Container */}
      <div className="relative">
        <div className="aspect-square bg-[#f5f5f5] p-2">
          <img 
            src={product.image} 
            alt={product.name}
            className="w-full h-full object-contain"
            loading="lazy"
          />
        </div>
        {hasDiscount && (
          <div className="absolute top-1 left-2 bg-[#D4A855] text-white text-[10px] md:text-xs font-bold px-2 py-0.5 rounded-full">
            ↓{product.discount}%
          </div>
        )}
      </div>

      {/* Info Container */}
      <div className="p-3 md:p-4 bg-white">
        <h3 className="text-[#1a1a1a] text-xs md:text-sm font-medium line-clamp-2 mb-2 min-h-[2.5em]">
          {product.name}
        </h3>
        
        <div className="flex items-baseline gap-2 mb-1 flex-wrap">
          <span className="text-[#1a1a1a] text-sm md:text-base font-bold">
            R$ {product.price.toFixed(2).replace(".", ",")}
          </span>
          {hasDiscount && (
            <span className="text-[#999] text-[10px] md:text-xs line-through">
              R$ {product.originalPrice.toFixed(2).replace(".", ",")}
            </span>
          )}
        </div>

        <p className="text-[#666] text-[10px] md:text-xs">
          em até <span className="font-semibold">12x</span> de{" "}
          <span className="text-[#D4A855] font-semibold">R$ {installmentValue}</span>
        </p>
      </div>
    </Link>
  );
};
