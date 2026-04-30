import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Product, ProductVariant } from '@/types/product';
import { toast } from 'sonner';

type ProductStatus = 'active' | 'draft' | 'archived';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (productsError) throw productsError;

      // Fetch images for all products
      const { data: imagesData, error: imagesError } = await supabase
        .from('product_images')
        .select('*')
        .order('position', { ascending: true });

      if (imagesError) throw imagesError;

      // Fetch variants for all products
      const { data: variantsData, error: variantsError } = await supabase
        .from('product_variants')
        .select('*')
        .order('created_at', { ascending: true });

      if (variantsError) throw variantsError;

      // Combine products with their images and variants
      const productsWithRelations: Product[] = (productsData || []).map(product => ({
        ...product,
        status: product.status as ProductStatus,
        images: (imagesData || []).filter(img => img.product_id === product.id),
        variants: (variantsData || []).filter(v => v.product_id === product.id),
      }));

      setProducts(productsWithRelations);
      setError(null);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const createProduct = async (productData: Partial<Product>, images?: File[], variants?: Partial<ProductVariant>[]) => {
    try {
      // Create the product
      const { data: product, error: productError } = await supabase
        .from('products')
        .insert({
          title: productData.title || 'Novo Produto',
          description: productData.description,
          status: productData.status || 'draft',
          vendor: productData.vendor,
          product_type: productData.product_type,
          tags: productData.tags,
          sku: productData.sku,
          barcode: productData.barcode,
          track_quantity: productData.track_quantity ?? true,
          quantity: productData.quantity ?? 0,
          price: productData.price ?? 0,
          compare_at_price: productData.compare_at_price,
          cost_per_item: productData.cost_per_item,
          weight: productData.weight,
          weight_unit: productData.weight_unit ?? 'g',
          requires_shipping: productData.requires_shipping ?? true,
          seo_title: productData.seo_title,
          seo_description: productData.seo_description,
          handle: productData.handle || productData.title?.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        })
        .select()
        .single();

      if (productError) throw productError;

      // Upload images if provided
      if (images && images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          const file = images[i];
          const fileExt = file.name.split('.').pop();
          const fileName = `${product.id}/${Date.now()}-${i}.${fileExt}`;

          const { error: uploadError } = await supabase.storage
            .from('product-images')
            .upload(fileName, file);

          if (uploadError) {
            console.error('Error uploading image:', uploadError);
            continue;
          }

          const { data: { publicUrl } } = supabase.storage
            .from('product-images')
            .getPublicUrl(fileName);

          await supabase.from('product_images').insert({
            product_id: product.id,
            url: publicUrl,
            alt_text: productData.title,
            position: i,
          });
        }
      }

      // Create variants if provided
      if (variants && variants.length > 0) {
        const variantsToInsert = variants.map(v => ({
          product_id: product.id,
          title: v.title || 'Padrão',
          sku: v.sku,
          price: v.price,
          compare_at_price: v.compare_at_price,
          quantity: v.quantity ?? 0,
          option1: v.option1,
          option2: v.option2,
          option3: v.option3,
        }));

        await supabase.from('product_variants').insert(variantsToInsert);
      }

      await fetchProducts();
      toast.success('Produto criado com sucesso!');
      return product;
    } catch (err) {
      console.error('Error creating product:', err);
      toast.error('Erro ao criar produto');
      throw err;
    }
  };

  const updateProduct = async (
    productId: string, 
    productData: Partial<Product>,
    newImages?: File[],
    imagesToDelete?: string[],
    variants?: Partial<ProductVariant>[]
  ) => {
    try {
      // Update the product
      const { error: productError } = await supabase
        .from('products')
        .update({
          title: productData.title,
          description: productData.description,
          status: productData.status,
          vendor: productData.vendor,
          product_type: productData.product_type,
          tags: productData.tags,
          sku: productData.sku,
          barcode: productData.barcode,
          track_quantity: productData.track_quantity,
          quantity: productData.quantity,
          price: productData.price,
          compare_at_price: productData.compare_at_price,
          cost_per_item: productData.cost_per_item,
          weight: productData.weight,
          weight_unit: productData.weight_unit,
          requires_shipping: productData.requires_shipping,
          seo_title: productData.seo_title,
          seo_description: productData.seo_description,
          handle: productData.handle,
        })
        .eq('id', productId);

      if (productError) throw productError;

      // Delete images if specified
      if (imagesToDelete && imagesToDelete.length > 0) {
        await supabase
          .from('product_images')
          .delete()
          .in('id', imagesToDelete);
      }

      // Upload new images
      if (newImages && newImages.length > 0) {
        const { data: existingImages } = await supabase
          .from('product_images')
          .select('position')
          .eq('product_id', productId)
          .order('position', { ascending: false })
          .limit(1);

        const startPosition = (existingImages?.[0]?.position ?? -1) + 1;

        for (let i = 0; i < newImages.length; i++) {
          const file = newImages[i];
          const fileExt = file.name.split('.').pop();
          const fileName = `${productId}/${Date.now()}-${i}.${fileExt}`;

          const { error: uploadError } = await supabase.storage
            .from('product-images')
            .upload(fileName, file);

          if (uploadError) {
            console.error('Error uploading image:', uploadError);
            continue;
          }

          const { data: { publicUrl } } = supabase.storage
            .from('product-images')
            .getPublicUrl(fileName);

          await supabase.from('product_images').insert({
            product_id: productId,
            url: publicUrl,
            alt_text: productData.title,
            position: startPosition + i,
          });
        }
      }

      // Update variants
      if (variants !== undefined) {
        // Delete all existing variants and recreate
        await supabase
          .from('product_variants')
          .delete()
          .eq('product_id', productId);

        if (variants.length > 0) {
          const variantsToInsert = variants.map(v => ({
            product_id: productId,
            title: v.title || 'Padrão',
            sku: v.sku,
            price: v.price,
            compare_at_price: v.compare_at_price,
            quantity: v.quantity ?? 0,
            option1: v.option1,
            option2: v.option2,
            option3: v.option3,
          }));

          await supabase.from('product_variants').insert(variantsToInsert);
        }
      }

      await fetchProducts();
      toast.success('Produto atualizado com sucesso!');
    } catch (err) {
      console.error('Error updating product:', err);
      toast.error('Erro ao atualizar produto');
      throw err;
    }
  };

  const deleteProduct = async (productId: string) => {
    try {
      // 1. Buscar imagens e deletar do storage em batch
      const { data: images } = await supabase
        .from('product_images')
        .select('url')
        .eq('product_id', productId);

      if (images && images.length > 0) {
        const paths = images
          .map(img => img.url.split('/product-images/')[1])
          .filter(Boolean) as string[];
        
        if (paths.length > 0) {
          await supabase.storage.from('product-images').remove(paths);
        }
      }

      // 2. Deletar tudo em paralelo (imagens, variantes, produto)
      await Promise.all([
        supabase.from('product_images').delete().eq('product_id', productId),
        supabase.from('product_variants').delete().eq('product_id', productId),
      ]);

      // 3. Deletar o produto
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) throw error;

      await fetchProducts();
      toast.success('Produto excluído com sucesso!');
    } catch (err) {
      console.error('Error deleting product:', err);
      toast.error('Erro ao excluir produto');
      throw err;
    }
  };

  const deleteProducts = async (productIds: string[]) => {
    try {
      // 1. Buscar TODAS as imagens de uma vez só
      const { data: allImages } = await supabase
        .from('product_images')
        .select('url')
        .in('product_id', productIds);

      // 2. Deletar do storage em BATCH (uma única chamada)
      if (allImages && allImages.length > 0) {
        const paths = allImages
          .map(img => img.url.split('/product-images/')[1])
          .filter(Boolean) as string[];
        
        if (paths.length > 0) {
          await supabase.storage.from('product-images').remove(paths);
        }
      }

      // 3. Deletar imagens e variantes em paralelo
      await Promise.all([
        supabase.from('product_images').delete().in('product_id', productIds),
        supabase.from('product_variants').delete().in('product_id', productIds),
      ]);

      // 4. Deletar todos os produtos
      const { error } = await supabase
        .from('products')
        .delete()
        .in('id', productIds);

      if (error) throw error;

      await fetchProducts();
      toast.success(`${productIds.length} produto(s) excluído(s)!`);
    } catch (err) {
      console.error('Error deleting products:', err);
      toast.error('Erro ao excluir produtos');
      throw err;
    }
  };

  return {
    products,
    isLoading,
    error,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    deleteProducts,
  };
}
