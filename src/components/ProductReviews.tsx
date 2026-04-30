import { Star, Camera } from "lucide-react";
import { getReviewsByProductId, Review } from "@/data/reviews";
import { useState, useMemo } from "react";
import { getPlantaReviews, getPlantaReviewsWithImages, getPlantaReviewStats, PlantaReview } from "@/data/plantaReviews";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface ProductReviewsProps {
  productId: string;
}

const PLANTA_PRODUCT_ID = "23cd769a-9ed9-4c1f-92b5-336685d6012f";
const REVIEWS_PER_PAGE = 6;

export const ProductReviews = ({ productId }: ProductReviewsProps) => {
  const [visibleCount, setVisibleCount] = useState(REVIEWS_PER_PAGE);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  // Verifica se é o produto da planta
  const isPlantaProduct = productId === PLANTA_PRODUCT_ID;
  
  // Obtém reviews apropriados
  const reviews = useMemo(() => {
    if (isPlantaProduct) {
      return getPlantaReviews() as (Review | PlantaReview)[];
    }
    return getReviewsByProductId(productId);
  }, [productId, isPlantaProduct]);
  
  const reviewsWithImages = useMemo(() => {
    if (isPlantaProduct) {
      return getPlantaReviewsWithImages();
    }
    return [];
  }, [isPlantaProduct]);
  
  const stats = useMemo(() => {
    if (isPlantaProduct) {
      return getPlantaReviewStats();
    }
    return {
      total: reviews.length,
      avgRating: reviews.length > 0 ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length : 0,
      withImages: 0
    };
  }, [isPlantaProduct, reviews]);

  if (reviews.length === 0) {
    return null;
  }

  const displayedReviews = reviews.slice(0, visibleCount);
  const hasMore = visibleCount < reviews.length;

  const loadMore = () => {
    setVisibleCount(prev => Math.min(prev + REVIEWS_PER_PAGE, reviews.length));
  };

  return (
    <section id="product-reviews" className="py-8 bg-background border-t border-border">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base font-medium text-foreground">
            Avaliações ({stats.total})
          </h2>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={14}
                  className={`${
                    star <= Math.round(stats.avgRating)
                      ? "text-foreground fill-foreground"
                      : "text-muted-foreground/30"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              {stats.avgRating.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Galeria de fotos dos clientes (apenas para produto planta) */}
        {reviewsWithImages.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Camera size={16} className="text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Fotos dos clientes ({reviewsWithImages.length})
              </span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {reviewsWithImages.map((review) => (
                <button
                  key={review.id}
                  onClick={() => setSelectedImage(review.image || null)}
                  className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border border-border hover:border-primary/50 transition-colors"
                >
                  <img
                    src={review.image}
                    alt={`Foto de ${review.author}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-6">
          {displayedReviews.map((review) => (
            <ReviewCard 
              key={review.id} 
              review={review} 
              onImageClick={(img) => setSelectedImage(img)}
            />
          ))}
        </div>

        {/* Show More */}
        {hasMore && (
          <button
            onClick={loadMore}
            className="mt-6 w-full py-3 text-sm text-muted-foreground hover:text-foreground transition-colors border-t border-border"
          >
            Ver mais avaliações ({reviews.length - visibleCount} restantes)
          </button>
        )}

        {/* Modal de imagem expandida */}
        <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
          <DialogContent className="max-w-lg p-2 bg-background">
            {selectedImage && (
              <img
                src={selectedImage}
                alt="Foto do cliente"
                className="w-full h-auto rounded-lg"
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
};

interface ReviewCardProps {
  review: Review | PlantaReview;
  onImageClick?: (image: string) => void;
}

const ReviewCard = ({ review, onImageClick }: ReviewCardProps) => {
  const hasImage = 'image' in review && review.image;
  
  return (
    <div className="pb-5 border-b border-border/50 last:border-0 last:pb-0">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">
            {review.author}
          </span>
          <span className="text-xs text-muted-foreground">
            {review.location}
          </span>
        </div>
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={10}
              className={`${
                star <= review.rating
                  ? "text-foreground fill-foreground"
                  : "text-muted-foreground/30"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Image (if exists) */}
      {hasImage && (
        <button
          onClick={() => onImageClick?.(review.image as string)}
          className="mb-3 w-24 h-24 rounded-lg overflow-hidden border border-border hover:border-primary/50 transition-colors"
        >
          <img
            src={review.image as string}
            alt={`Foto de ${review.author}`}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </button>
      )}

      {/* Comment */}
      <p className="text-sm text-muted-foreground leading-relaxed">
        {review.comment}
      </p>

      {/* Date */}
      <span className="block mt-2 text-xs text-muted-foreground/60">
        {review.date}
      </span>
    </div>
  );
};
