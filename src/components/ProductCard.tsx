import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { Product } from "@/data/products";
import { useWishlist } from "@/contexts/WishlistContext";
import { useCart } from "@/contexts/CartContext";
import { useState, useRef, memo, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import promoBadge from "@/assets/promo-badge.png";

interface ProductCardProps {
  product: Product;
  showAddToCart?: boolean;
  priority?: boolean; // For above-the-fold products
}

// Utensílios são tamanho único
const getSizesForProduct = (_category: string) => {
  return ['Único'];
};

const ProductCardComponent = ({ product, showAddToCart = true, priority = false }: ProductCardProps) => {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const isFavorite = isInWishlist(product.id);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  
  // Touch handling for swipe
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);

  const formatPrice = useCallback((price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }, []);

  const handleFavoriteClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  }, [product, toggleWishlist]);

  const handleAddToCartClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedSize(null);
    setIsDialogOpen(true);
  }, []);

  const handleSizeSelect = useCallback((size: string) => {
    setSelectedSize(size);
  }, []);

  const handleConfirmAddToCart = useCallback(() => {
    if (selectedSize) {
      addToCart(product, 1);
      toast.success(`${product.name} (${selectedSize}) adicionado à Sacola!`);
      setIsDialogOpen(false);
      setSelectedSize(null);
    }
  }, [addToCart, product, selectedSize]);

  // Touch event handlers for swipe
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback(() => {
    const swipeThreshold = 50;
    const diff = touchStartX.current - touchEndX.current;
    
    if (product.images && product.images.length > 1) {
      if (diff > swipeThreshold) {
        setCurrentImageIndex(prev => 
          prev < product.images.length - 1 ? prev + 1 : 0
        );
      } else if (diff < -swipeThreshold) {
        setCurrentImageIndex(prev => 
          prev > 0 ? prev - 1 : product.images.length - 1
        );
      }
    }
  }, [product.images]);

  const handleImageLoad = useCallback(() => {
    setImageLoaded(true);
  }, []);

  const currentImage = product.images && product.images.length > 0 
    ? product.images[currentImageIndex] 
    : product.image;

  return (
    <>
      <div className="relative bg-background group">
        {/* Image container */}
        <Link to={`/produto/${product.slug}`} className="block">
          <div 
            className="relative aspect-[3/4] overflow-hidden bg-muted"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {/* Skeleton placeholder */}
            {!imageLoaded && (
              <div className="absolute inset-0 bg-muted animate-pulse" />
            )}
            <img 
              src={currentImage} 
              alt={product.name}
              className={`w-full h-full object-cover transition-opacity duration-200 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={priority ? "high" : "auto"}
              onLoad={handleImageLoad}
              width={300}
              height={400}
            />
            
            {/* Image indicators - only show if more than 1 image */}
            {product.images && product.images.length > 1 && (
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 md:hidden">
                {product.images.slice(0, 2).map((_, index) => (
                  <span 
                    key={index}
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${
                      index === currentImageIndex ? 'bg-foreground' : 'bg-foreground/30'
                    }`}
                  />
                ))}
              </div>
            )}
            
            {/* Discount badge with percentage and promo image */}
            {product.discount > 0 && (
              <div className="absolute top-1.5 left-1.5 flex flex-col items-start gap-0.5">
                <span className="px-1.5 py-0.5 bg-[#22c55e] text-white text-[7px] font-medium uppercase tracking-wider">
                  {product.discount}% off
                </span>
                <img src={promoBadge} alt="Promo" className="w-6 h-auto" />
              </div>
            )}

            {/* Favorite button */}
            <button 
              className={`absolute top-2 right-2 p-1 transition-all duration-300 ${
                isFavorite ? "scale-110" : "hover:scale-110"
              }`}
              onClick={handleFavoriteClick}
              aria-label={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            >
              <Heart 
                size={20} 
                strokeWidth={1.5}
                className={`transition-colors duration-300 ${
                  isFavorite ? "fill-red-500 text-red-500" : "text-gray-800"
                }`}
              />
            </button>
          </div>
        </Link>

        {/* Add to Cart - Below image, minimal */}
        {showAddToCart && (
          <button
            onClick={handleAddToCartClick}
            className="w-full py-2 text-[10px] text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors text-center"
          >
            + adicionar
          </button>
        )}

        {/* Content */}
        <div className="pb-2">
          <Link to={`/produto/${product.slug}`} className="block">

            {/* Name */}
            <h3 className="text-[12px] font-medium text-muted-foreground line-clamp-2 min-h-[36px] mb-2 leading-snug">
              {product.name}
            </h3>

            {/* Prices */}
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                {product.discount > 0 && (
                  <span className="text-[11px] text-muted-foreground line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
                <span className="text-sm font-semibold text-foreground">
                  {formatPrice(product.price)}
                </span>
              </div>
              <span className="block text-[10px] text-muted-foreground">
                ou {product.installments.count}x de R$ {product.installments.value.toFixed(2).replace('.', ',')}
              </span>
            </div>
          </Link>
        </div>
      </div>

      {/* Size Selection Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[360px] p-0 gap-0 bg-white border-0 shadow-xl">
          <DialogHeader className="p-4 border-b border-gray-100">
            <DialogTitle className="text-sm font-medium uppercase tracking-wider text-center text-black">
              Selecione o tamanho
            </DialogTitle>
          </DialogHeader>
          
          <div className="p-4 bg-white">
            {/* Product Info Mini */}
            <div className="flex gap-3 mb-4 pb-4 border-b border-gray-100">
              <img 
                src={product.image} 
                alt={product.name}
                className="w-16 h-20 object-cover"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                  {product.brand}
                </p>
                <h4 className="text-xs font-medium text-black line-clamp-2 mt-0.5">
                  {product.name}
                </h4>
                <p className="text-sm font-semibold text-foreground mt-1">
                  {formatPrice(product.price)}
                </p>
              </div>
            </div>

            {/* Size Options */}
            <div className="grid gap-2 mb-4 grid-cols-1">
              {getSizesForProduct(product.category).map((size) => (
                <button
                  key={size}
                  onClick={() => handleSizeSelect(size)}
                  className={`py-3 border text-xs font-medium transition-colors rounded-full ${
                    selectedSize === size
                      ? 'border-black bg-black text-white'
                      : 'border-gray-200 text-black hover:border-black'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleConfirmAddToCart}
              disabled={!selectedSize}
              className={`w-full py-3 text-xs font-medium uppercase tracking-wider transition-colors rounded-full ${
                selectedSize
                  ? 'bg-black text-white hover:bg-gray-800'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              {selectedSize ? 'adicionar à Sacola' : 'selecione um tamanho'}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

// Memoized to prevent unnecessary re-renders when parent updates
export const ProductCard = memo(ProductCardComponent);
