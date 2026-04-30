import React, { useState, useEffect, useCallback } from 'react';
import { Product, ProductVariant, ProductImage } from '@/types/product';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  ArrowLeft, 
  Save, 
  Trash2, 
  Eye,
  Globe,
  X
} from 'lucide-react';
import { ProductImageUploader } from './ProductImageUploader';
import { ProductVariants } from './ProductVariants';

interface VariantOption {
  name: string;
  values: string[];
}

interface ProductEditorProps {
  product?: Product | null;
  onSave: (
    productData: Partial<Product>, 
    newImages?: File[], 
    imagesToDelete?: string[],
    variants?: Partial<ProductVariant>[]
  ) => Promise<void>;
  onDelete?: () => void;
  onBack: () => void;
  isLoading?: boolean;
}

export const ProductEditor: React.FC<ProductEditorProps> = ({
  product,
  onSave,
  onDelete,
  onBack,
  isLoading = false,
}) => {
  const isEditing = !!product;

  // Form state
  const [title, setTitle] = useState(product?.title || '');
  const [description, setDescription] = useState(product?.description || '');
  const [status, setStatus] = useState<'active' | 'draft' | 'archived'>(product?.status || 'draft');
  const [vendor, setVendor] = useState(product?.vendor || '');
  const [productType, setProductType] = useState(product?.product_type || '');
  const [tags, setTags] = useState<string[]>(product?.tags || []);
  const [tagInput, setTagInput] = useState('');
  
  // Pricing
  const [price, setPrice] = useState(product?.price?.toString() || '');
  const [compareAtPrice, setCompareAtPrice] = useState(product?.compare_at_price?.toString() || '');
  const [costPerItem, setCostPerItem] = useState(product?.cost_per_item?.toString() || '');

  // Inventory
  const [sku, setSku] = useState(product?.sku || '');
  const [barcode, setBarcode] = useState(product?.barcode || '');
  const [trackQuantity, setTrackQuantity] = useState(product?.track_quantity ?? true);
  const [quantity, setQuantity] = useState(product?.quantity?.toString() || '0');

  // Shipping
  const [requiresShipping, setRequiresShipping] = useState(product?.requires_shipping ?? true);
  const [weight, setWeight] = useState(product?.weight?.toString() || '');
  const [weightUnit, setWeightUnit] = useState(product?.weight_unit || 'g');

  // SEO
  const [seoTitle, setSeoTitle] = useState(product?.seo_title || '');
  const [seoDescription, setSeoDescription] = useState(product?.seo_description || '');
  const [handle, setHandle] = useState(product?.handle || '');

  // Images
  const [existingImages, setExistingImages] = useState<ProductImage[]>(product?.images || []);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);

  // Variants
  const [variants, setVariants] = useState<Partial<ProductVariant>[]>(product?.variants || []);
  const [variantOptions, setVariantOptions] = useState<VariantOption[]>(() => {
    if (!product?.variants || product.variants.length === 0) return [];
    
    // Reconstruct options from variants
    const options: VariantOption[] = [];
    const option1Values = new Set<string>();
    const option2Values = new Set<string>();
    const option3Values = new Set<string>();
    
    product.variants.forEach(v => {
      if (v.option1) option1Values.add(v.option1);
      if (v.option2) option2Values.add(v.option2);
      if (v.option3) option3Values.add(v.option3);
    });

    if (option1Values.size > 0) options.push({ name: 'Tamanho', values: Array.from(option1Values) });
    if (option2Values.size > 0) options.push({ name: 'Cor', values: Array.from(option2Values) });
    if (option3Values.size > 0) options.push({ name: 'Material', values: Array.from(option3Values) });
    
    return options;
  });

  const [isSaving, setIsSaving] = useState(false);

  // Calculations
  const priceNum = parseFloat(price) || 0;
  const compareAtNum = parseFloat(compareAtPrice) || 0;
  const costNum = parseFloat(costPerItem) || 0;
  const margin = priceNum > 0 && costNum > 0 ? ((priceNum - costNum) / priceNum * 100).toFixed(1) : '-';
  const profit = priceNum > 0 && costNum > 0 ? (priceNum - costNum).toFixed(2) : '-';
  const discount = compareAtNum > 0 && priceNum < compareAtNum 
    ? ((compareAtNum - priceNum) / compareAtNum * 100).toFixed(0) 
    : null;

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleDeleteExistingImage = (imageId: string) => {
    setImagesToDelete([...imagesToDelete, imageId]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      return;
    }

    setIsSaving(true);
    try {
      const productData: Partial<Product> = {
        title: title.trim(),
        description: description.trim() || null,
        status,
        vendor: vendor.trim() || null,
        product_type: productType.trim() || null,
        tags: tags.length > 0 ? tags : null,
        sku: sku.trim() || null,
        barcode: barcode.trim() || null,
        track_quantity: trackQuantity,
        quantity: parseInt(quantity) || 0,
        price: parseFloat(price) || 0,
        compare_at_price: parseFloat(compareAtPrice) || null,
        cost_per_item: parseFloat(costPerItem) || null,
        weight: parseFloat(weight) || null,
        weight_unit: weightUnit,
        requires_shipping: requiresShipping,
        seo_title: seoTitle.trim() || null,
        seo_description: seoDescription.trim() || null,
        handle: handle.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      };

      await onSave(
        productData, 
        newImages.length > 0 ? newImages : undefined, 
        imagesToDelete.length > 0 ? imagesToDelete : undefined,
        variantOptions.length > 0 ? variants : undefined
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button type="button" variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{isEditing ? 'Editar produto' : 'Adicionar produto'}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isEditing && onDelete && (
            <Button type="button" variant="outline" onClick={onDelete}>
              <Trash2 className="h-4 w-4 mr-2" />
              Excluir
            </Button>
          )}
          <Button type="submit" disabled={isSaving || isLoading || !title.trim()}>
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? 'Salvando...' : 'Salvar'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title and Description */}
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div>
                <Label htmlFor="title">Título</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Nome do produto"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descreva o produto..."
                  rows={6}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Media */}
          <Card>
            <CardContent className="pt-6">
              <ProductImageUploader
                existingImages={existingImages}
                newImages={newImages}
                imagesToDelete={imagesToDelete}
                onNewImagesChange={setNewImages}
                onDeleteExisting={handleDeleteExistingImage}
              />
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Preços</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Preço</Label>
                  <div className="relative mt-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">R$</span>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="compareAtPrice">Preço comparativo</Label>
                  <div className="relative mt-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">R$</span>
                    <Input
                      id="compareAtPrice"
                      type="number"
                      step="0.01"
                      min="0"
                      value={compareAtPrice}
                      onChange={(e) => setCompareAtPrice(e.target.value)}
                      placeholder="Opcional"
                      className="pl-10"
                    />
                  </div>
                  {discount && (
                    <p className="text-xs text-green-600 mt-1">Desconto de {discount}%</p>
                  )}
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="costPerItem">Custo por item</Label>
                  <div className="relative mt-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">R$</span>
                    <Input
                      id="costPerItem"
                      type="number"
                      step="0.01"
                      min="0"
                      value={costPerItem}
                      onChange={(e) => setCostPerItem(e.target.value)}
                      placeholder="0.00"
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <Label>Margem</Label>
                  <div className="h-9 flex items-center text-sm text-muted-foreground mt-1">
                    {margin}%
                  </div>
                </div>
                <div>
                  <Label>Lucro</Label>
                  <div className="h-9 flex items-center text-sm text-muted-foreground mt-1">
                    R$ {profit}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Inventory */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Inventário</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sku">SKU (Unidade de Manutenção de Estoque)</Label>
                  <Input
                    id="sku"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="barcode">Código de barras (ISBN, UPC, GTIN, etc.)</Label>
                  <Input
                    id="barcode"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>

              <Separator />

              <div className="flex items-center gap-2">
                <Checkbox
                  id="trackQuantity"
                  checked={trackQuantity}
                  onCheckedChange={(checked) => setTrackQuantity(checked as boolean)}
                />
                <Label htmlFor="trackQuantity" className="cursor-pointer">
                  Rastrear quantidade
                </Label>
              </div>

              {trackQuantity && (
                <div className="max-w-[200px]">
                  <Label htmlFor="quantity">Quantidade</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="0"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="mt-1"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Shipping */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Envio</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="requiresShipping"
                  checked={requiresShipping}
                  onCheckedChange={(checked) => setRequiresShipping(checked as boolean)}
                />
                <Label htmlFor="requiresShipping" className="cursor-pointer">
                  Este é um produto físico
                </Label>
              </div>

              {requiresShipping && (
                <div className="grid grid-cols-2 gap-4 max-w-sm">
                  <div>
                    <Label htmlFor="weight">Peso</Label>
                    <Input
                      id="weight"
                      type="number"
                      step="0.01"
                      min="0"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="weightUnit">Unidade</Label>
                    <Select value={weightUnit} onValueChange={setWeightUnit}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="g">g</SelectItem>
                        <SelectItem value="kg">kg</SelectItem>
                        <SelectItem value="oz">oz</SelectItem>
                        <SelectItem value="lb">lb</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Variants */}
          <Card>
            <CardContent className="pt-6">
              <ProductVariants
                variants={variants}
                options={variantOptions}
                onOptionsChange={setVariantOptions}
                onVariantsChange={setVariants}
                basePrice={parseFloat(price) || 0}
              />
            </CardContent>
          </Card>

          {/* SEO */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Otimização de mecanismo de pesquisa</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Preview */}
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2 text-blue-600 text-sm mb-1">
                  <Globe className="h-4 w-4" />
                  <span>exemplo.com.br/produtos/{handle || 'produto'}</span>
                </div>
                <p className="text-lg text-blue-800 hover:underline cursor-pointer">
                  {seoTitle || title || 'Título do produto'}
                </p>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {seoDescription || description || 'Adicione uma descrição para aparecer nos resultados de busca.'}
                </p>
              </div>

              <div>
                <Label htmlFor="seoTitle">Título da página</Label>
                <Input
                  id="seoTitle"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder={title || 'Título do produto'}
                  maxLength={70}
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {seoTitle.length || title.length}/70 caracteres
                </p>
              </div>

              <div>
                <Label htmlFor="seoDescription">Meta descrição</Label>
                <Textarea
                  id="seoDescription"
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Descrição para mecanismos de busca"
                  maxLength={320}
                  rows={3}
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {seoDescription.length}/320 caracteres
                </p>
              </div>

              <div>
                <Label htmlFor="handle">Handle do URL</Label>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-muted-foreground">exemplo.com.br/produtos/</span>
                  <Input
                    id="handle"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                    placeholder={title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
                    className="flex-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500"></span>
                      Ativo
                    </div>
                  </SelectItem>
                  <SelectItem value="draft">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                      Rascunho
                    </div>
                  </SelectItem>
                  <SelectItem value="archived">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-gray-400"></span>
                      Arquivado
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Product organization */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Organização do produto</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="productType">Tipo de produto</Label>
                <Input
                  id="productType"
                  value={productType}
                  onChange={(e) => setProductType(e.target.value)}
                  placeholder="Ex: Vestido, Chinelo"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="vendor">Fornecedor</Label>
                <Input
                  id="vendor"
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  placeholder="Ex: Farm Rio"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="tags">Tags</Label>
                <Input
                  id="tags"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="Adicionar tag e pressionar Enter"
                  className="mt-1"
                />
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="pl-2 pr-1">
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-1 hover:bg-muted rounded-full p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
};
