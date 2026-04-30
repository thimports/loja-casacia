import { Clock, Star } from 'lucide-react';
import { useMemo } from 'react';
import { getPlantaReviewStats, getPlantaReviews } from '@/data/plantaReviews';
import { getReviewsByProductId } from '@/data/reviews';

interface ProductUrgencyProps {
  productId: string;
  productName: string;
}

const PLANTA_PRODUCT_ID = "23cd769a-9ed9-4c1f-92b5-336685d6012f";

export const ProductUrgency = ({ productId }: ProductUrgencyProps) => {
  // Get review stats based on product
  const reviewStats = useMemo(() => {
    if (productId === PLANTA_PRODUCT_ID) {
      return getPlantaReviewStats();
    }
    const reviews = getReviewsByProductId(productId);
    return {
      total: reviews.length,
      avgRating: reviews.length > 0 
        ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length 
        : 0
    };
  }, [productId]);

  const scrollToReviews = () => {
    const reviewsSection = document.getElementById('product-reviews');
    if (reviewsSection) {
      reviewsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-3">
      {/* Container com badge de vendidos e avaliações */}
      <div className="flex items-center justify-between gap-3">
        {/* Time-based Urgency Alert */}
        <div className="flex items-center gap-2 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 px-3 py-2 rounded-lg">
          <Clock size={14} className="flex-shrink-0 animate-pulse" />
          <span className="text-[11px] font-medium">
            Últimas horas em promoção!
          </span>
        </div>

        {/* Reviews Rating - Right side */}
        {reviewStats.total > 0 && (
          <button
            onClick={scrollToReviews}
            className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
          >
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={14}
                  className={`${
                    star <= Math.round(reviewStats.avgRating)
                      ? "text-yellow-400 fill-yellow-400"
                      : star - 0.5 <= reviewStats.avgRating
                        ? "text-yellow-400 fill-yellow-400/50"
                        : "text-muted-foreground/30"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {reviewStats.total} avaliações
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
