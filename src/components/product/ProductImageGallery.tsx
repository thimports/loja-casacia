import { useState } from "react";

interface ProductImageGalleryProps {
  images: string[];
  productName: string;
  discount?: number;
  promoBadge?: string;
}

export const ProductImageGallery = ({ 
  images, 
  productName,
  discount = 0,
  promoBadge
}: ProductImageGalleryProps) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [imagesLoaded, setImagesLoaded] = useState<Record<number, boolean>>({});

  return (
    <div className="flex gap-4">
      {/* Thumbnails - Coluna esquerda */}
      <div className="flex flex-col gap-3 w-20 flex-shrink-0">
        {images.map((img, index) => (
          <button
            key={index}
            onClick={() => setSelectedImage(index)}
            className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
              selectedImage === index 
                ? "border-foreground" 
                : "border-transparent hover:border-muted-foreground/30"
            }`}
          >
            <img
              src={img}
              alt={`Miniatura ${index + 1}`}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </button>
        ))}
      </div>

      {/* Imagem Principal - Lado direito */}
      <div className="flex-1 relative">
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted">
          {!imagesLoaded[selectedImage] && (
            <div className="absolute inset-0 bg-gradient-to-b from-muted to-muted/50 animate-pulse" />
          )}
          {selectedImage === 0 && discount > 0 && promoBadge && (
            <div className="absolute top-4 left-4 z-10">
              <img src={promoBadge} alt="Promo" className="w-14 h-auto" />
            </div>
          )}
          <img
            src={images[selectedImage]}
            alt={`${productName} - Imagem ${selectedImage + 1}`}
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              imagesLoaded[selectedImage] ? 'opacity-100' : 'opacity-0'
            }`}
            loading="eager"
            fetchPriority="high"
            onLoad={() => setImagesLoaded(prev => ({ ...prev, [selectedImage]: true }))}
          />
        </div>
      </div>
    </div>
  );
};
