import React, { useCallback, useState } from 'react';
import { ProductImage } from '@/types/product';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Upload, X, GripVertical, Image as ImageIcon } from 'lucide-react';

interface ProductImageUploaderProps {
  existingImages: ProductImage[];
  newImages: File[];
  imagesToDelete: string[];
  onNewImagesChange: (files: File[]) => void;
  onDeleteExisting: (imageId: string) => void;
  onReorder?: (images: ProductImage[]) => void;
}

export const ProductImageUploader: React.FC<ProductImageUploaderProps> = ({
  existingImages,
  newImages,
  imagesToDelete,
  onNewImagesChange,
  onDeleteExisting,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files).filter(file => 
      file.type.startsWith('image/')
    );
    
    if (files.length > 0) {
      onNewImagesChange([...newImages, ...files]);
    }
  }, [newImages, onNewImagesChange]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onNewImagesChange([...newImages, ...files]);
    }
    e.target.value = '';
  };

  const handleRemoveNewImage = (index: number) => {
    const updated = [...newImages];
    updated.splice(index, 1);
    onNewImagesChange(updated);
  };

  const visibleExistingImages = existingImages.filter(img => !imagesToDelete.includes(img.id));
  const hasImages = visibleExistingImages.length > 0 || newImages.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Mídia</h3>
      </div>

      {/* Drop zone */}
      <div
        className={cn(
          "border-2 border-dashed rounded-lg p-6 transition-colors",
          isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25",
          hasImages && "p-4"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {!hasImages ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="p-3 bg-muted rounded-full mb-4">
              <Upload className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              Arraste imagens aqui ou clique para fazer upload
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              Aceita JPG, PNG, GIF até 10MB
            </p>
            <label>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleFileSelect}
              />
              <Button type="button" variant="outline" asChild>
                <span>Selecionar arquivos</span>
              </Button>
            </label>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Image grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {visibleExistingImages.map((image, index) => (
                <div 
                  key={image.id} 
                  className={cn(
                    "relative group aspect-square rounded-lg overflow-hidden border bg-muted",
                    index === 0 && "col-span-2 row-span-2"
                  )}
                >
                  <img 
                    src={image.url} 
                    alt={image.alt_text || 'Produto'} 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onDeleteExisting(image.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <GripVertical className="h-5 w-5 text-white drop-shadow-md cursor-grab" />
                  </div>
                  {index === 0 && (
                    <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                      Principal
                    </div>
                  )}
                </div>
              ))}

              {newImages.map((file, index) => (
                <div 
                  key={`new-${index}`} 
                  className={cn(
                    "relative group aspect-square rounded-lg overflow-hidden border bg-muted",
                    visibleExistingImages.length === 0 && index === 0 && "col-span-2 row-span-2"
                  )}
                >
                  <img 
                    src={URL.createObjectURL(file)} 
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleRemoveNewImage(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="absolute top-2 right-2">
                    <span className="bg-blue-500 text-white text-xs px-2 py-0.5 rounded">Novo</span>
                  </div>
                </div>
              ))}

              {/* Add more button */}
              <label className="aspect-square rounded-lg border-2 border-dashed border-muted-foreground/25 flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleFileSelect}
                />
                <ImageIcon className="h-6 w-6 text-muted-foreground mb-2" />
                <span className="text-xs text-muted-foreground">Adicionar</span>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
