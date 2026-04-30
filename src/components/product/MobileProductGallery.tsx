import { useState, useRef } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";

interface MobileProductGalleryProps {
  images: string[];
  productName: string;
  discount?: number;
  onExpandImage?: () => void;
}

export const MobileProductGallery = ({
  images,
  productName,
  discount = 0,
  onExpandImage,
}: MobileProductGalleryProps) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [imagesLoaded, setImagesLoaded] = useState<Record<number, boolean>>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handlePrev = () => {
    const newIndex = selectedImage > 0 ? selectedImage - 1 : images.length - 1;
    setSelectedImage(newIndex);
    scrollToImage(newIndex);
  };

  const handleNext = () => {
    const newIndex = selectedImage < images.length - 1 ? selectedImage + 1 : 0;
    setSelectedImage(newIndex);
    scrollToImage(newIndex);
  };

  const scrollToImage = (index: number) => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        left: index * scrollContainerRef.current.offsetWidth,
        behavior: "smooth",
      });
    }
  };

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const scrollLeft = scrollContainerRef.current.scrollLeft;
      const width = scrollContainerRef.current.offsetWidth;
      const index = Math.round(scrollLeft / width);
      if (index !== selectedImage) {
        setSelectedImage(index);
      }
    }
  };

  const handleThumbnailClick = (index: number) => {
    setSelectedImage(index);
    scrollToImage(index);
  };

  return (
    <div className="relative bg-white">

      {/* Main Image Container */}
      <div className="relative aspect-square">
        {/* Swipeable Image Container */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex h-full overflow-x-auto snap-x snap-mandatory scrollbar-hide"
        >
          {images.map((img, index) => (
            <div
              key={index}
              className="flex-shrink-0 w-full h-full snap-center relative"
            >
              {!imagesLoaded[index] && (
                <div className="absolute inset-0 bg-muted animate-pulse" />
              )}
              <img
                src={img}
                alt={`${productName} - Imagem ${index + 1}`}
                className={`w-full h-full object-contain p-4 transition-opacity duration-300 ${
                  imagesLoaded[index] ? "opacity-100" : "opacity-0"
                }`}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                onLoad={() =>
                  setImagesLoaded((prev) => ({ ...prev, [index]: true }))
                }
              />
            </div>
          ))}
        </div>

        {/* Expand Icon */}
        {onExpandImage && (
          <button
            onClick={onExpandImage}
            className="absolute bottom-3 left-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm"
            aria-label="Expandir imagem"
          >
            <Maximize2 size={16} className="text-foreground" />
          </button>
        )}

        {/* Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm"
              aria-label="Imagem anterior"
            >
              <ChevronLeft size={18} className="text-foreground" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm"
              aria-label="Próxima imagem"
            >
              <ChevronRight size={18} className="text-foreground" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 px-4 py-3 overflow-x-auto scrollbar-hide">
          {images.map((img, index) => (
            <button
              key={index}
              onClick={() => handleThumbnailClick(index)}
              className={`w-16 h-20 flex-shrink-0 border-2 rounded overflow-hidden transition-all ${
                selectedImage === index
                  ? "border-foreground"
                  : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <img
                src={img}
                alt={`Miniatura ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
