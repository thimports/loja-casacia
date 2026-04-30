import { Link } from "react-router-dom";
import { Heart, Star } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Badge } from "@/components/ui/badge";
import { Product } from "@/data/products";

interface FeaturedCarouselProps {
  products: Product[];
  title: string;
  bannerImage: string;
}

export const FeaturedCarousel = ({ products, title, bannerImage }: FeaturedCarouselProps) => {
  return (
    <section className="py-8 sm:py-12 md:py-16">
      <div className="container mx-auto px-3 sm:px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground">
            {title}
          </h2>
          <Link 
            to="/colecao"
            className="text-primary hover:text-primary/80 text-sm font-medium flex items-center gap-1"
          >
            <span className="hidden sm:inline">Veja Mais</span> <span>→</span>
          </Link>
        </div>

        {/* Main Content */}
        <div className="flex gap-3 md:gap-6">
          {/* Static Banner - Always visible */}
          <div className="w-[45%] sm:w-[280px] lg:w-[320px] flex-shrink-0">
            <Link to="/colecao" className="block h-full">
              <img 
                src={bannerImage}
                alt="Promoção de Natal"
                className="w-full h-full object-cover rounded-2xl"
                loading="lazy"
                decoding="async"
              />
            </Link>
          </div>

          {/* Products Carousel */}
          <div className="flex-1 min-w-0">
            <Carousel
              opts={{
                align: "start",
                loop: true,
              }}
              className="w-full"
            >
              <CarouselContent className="-ml-3 sm:-ml-4">
                {products.map((product) => (
                  <CarouselItem 
                    key={product.id} 
                    className="pl-3 sm:pl-4 basis-[70%] sm:basis-1/2 md:basis-1/2 lg:basis-1/3"
                  >
                    <ProductCarouselCard product={product} />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="flex justify-center gap-2 mt-6">
                <CarouselPrevious className="static translate-y-0 h-10 w-10 border-border" />
                <CarouselNext className="static translate-y-0 h-10 w-10 border-border" />
              </div>
            </Carousel>
          </div>
        </div>
      </div>
    </section>
  );
};

interface ProductCarouselCardProps {
  product: Product;
}

const ProductCarouselCard = ({ product }: ProductCarouselCardProps) => {
  return (
    <div className="group bg-background rounded-xl overflow-hidden border border-border/50 hover:shadow-lg transition-shadow duration-300">
      <Link to={`/produto/${product.slug}`} className="block">
        {/* Image Container */}
        <div className="relative aspect-[2/3] overflow-hidden">
          <img 
            src={product.image} 
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />
          
          {/* Discount Badge */}
          {product.discount > 0 && (
            <Badge className="absolute top-2 left-2 bg-primary text-white text-xs font-bold px-2 py-1">
              -{product.discount}%
            </Badge>
          )}

          {/* Favorite Button */}
          <button 
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center hover:bg-white transition-colors"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <Heart size={16} className="text-muted-foreground hover:text-red-500 transition-colors" />
          </button>

          {/* Free Shipping Badge */}
          <div className="absolute bottom-2 left-2 bg-primary/90 text-white text-[10px] sm:text-xs font-semibold px-2 py-1 rounded">
            FRETE GRÁTIS 🚚
          </div>
        </div>

        {/* Product Info */}
        <div className="p-3 sm:p-4">
          {/* Brand */}
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
            {product.brand}
          </p>

          {/* Name */}
          <h3 className="text-xs sm:text-sm font-medium text-foreground line-clamp-3 mb-2 min-h-[3rem] sm:min-h-[2.5rem]">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1 mb-2">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                size={12} 
                className="fill-yellow-400 text-yellow-400"
              />
            ))}
          </div>

          {/* Prices */}
          <div className="space-y-1">
            {product.discount > 0 && (
              <p className="text-xs text-foreground line-through">
                R$ {product.originalPrice.toFixed(2).replace('.', ',')}
              </p>
            )}
            <p className="text-base sm:text-lg font-bold text-[#22c55e]">
              R$ {product.price.toFixed(2).replace('.', ',')}
            </p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">
              {product.installments.count}x R$ {product.installments.value.toFixed(2).replace('.', ',')}
            </p>
          </div>
        </div>
      </Link>
    </div>
  );
};
