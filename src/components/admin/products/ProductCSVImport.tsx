import React, { useState, useCallback, useMemo } from 'react';
import { ShopifyCSVRow } from '@/types/product';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Upload, FileText, Check, X, AlertTriangle, ArrowLeft, Loader2, ChevronDown, FileSpreadsheet, Package, Layers } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ProductCSVImportProps {
  onBack: () => void;
  onComplete: () => void;
}

interface ParsedProduct {
  handle: string;
  title: string;
  description: string;
  vendor: string;
  productType: string;
  tags: string[];
  status: 'active' | 'draft' | 'archived';
  price: number;
  compareAtPrice: number | null;
  costPerItem: number | null;
  sku: string | null;
  barcode: string | null;
  quantity: number;
  weight: number | null;
  weightUnit: string;
  requiresShipping: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  images: { url: string; altText: string | null; position: number }[];
  variants: {
    title: string;
    sku: string | null;
    price: number;
    compareAtPrice: number | null;
    quantity: number;
    option1: string | null;
    option2: string | null;
    option3: string | null;
  }[];
  rowCount: number; // How many CSV rows this product spans
}

interface ImportError {
  row: number;
  message: string;
}

interface CSVParseStats {
  totalLines: number;
  uniqueProducts: number;
  totalVariants: number;
  detectedColumns: string[];
  hasHandleColumn: boolean;
  emptyHandleCount: number;
}

// Normalize header for case-insensitive matching
const normalizeHeader = (header: string): string => {
  return header.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
};

// Map of normalized headers to Shopify standard names
const HEADER_MAPPINGS: Record<string, string> = {
  'handle': 'Handle',
  'title': 'Title',
  'bodyhtml': 'Body (HTML)',
  'body': 'Body (HTML)',
  'description': 'Body (HTML)',
  'vendor': 'Vendor',
  'type': 'Type',
  'producttype': 'Type',
  'tags': 'Tags',
  'status': 'Status',
  'variantprice': 'Variant Price',
  'price': 'Variant Price',
  'variantcompareatprice': 'Variant Compare At Price',
  'compareatprice': 'Variant Compare At Price',
  'costperitem': 'Cost per item',
  'variantsku': 'Variant SKU',
  'sku': 'Variant SKU',
  'variantbarcode': 'Variant Barcode',
  'barcode': 'Variant Barcode',
  'variantinventoryqty': 'Variant Inventory Qty',
  'inventoryqty': 'Variant Inventory Qty',
  'qty': 'Variant Inventory Qty',
  'quantity': 'Variant Inventory Qty',
  'variantgrams': 'Variant Grams',
  'weight': 'Variant Grams',
  'variantweightunit': 'Variant Weight Unit',
  'weightunit': 'Variant Weight Unit',
  'variantrequiresshipping': 'Variant Requires Shipping',
  'requiresshipping': 'Variant Requires Shipping',
  'seotitle': 'SEO Title',
  'seodescription': 'SEO Description',
  'imagesrc': 'Image Src',
  'imagealttext': 'Image Alt Text',
  'imageposition': 'Image Position',
  'option1name': 'Option1 Name',
  'option1value': 'Option1 Value',
  'option2name': 'Option2 Name',
  'option2value': 'Option2 Value',
  'option3name': 'Option3 Name',
  'option3value': 'Option3 Value',
};

export const ProductCSVImport: React.FC<ProductCSVImportProps> = ({
  onBack,
  onComplete,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [csvData, setCsvData] = useState<ShopifyCSVRow[]>([]);
  const [parsedProducts, setParsedProducts] = useState<ParsedProduct[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [errors, setErrors] = useState<ImportError[]>([]);
  const [importedCount, setImportedCount] = useState(0);
  const [step, setStep] = useState<'upload' | 'preview' | 'importing' | 'complete'>('upload');
  const [parseStats, setParseStats] = useState<CSVParseStats | null>(null);
  const [showDebug, setShowDebug] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && (selectedFile.type === 'text/csv' || selectedFile.name.endsWith('.csv'))) {
      setFile(selectedFile);
      parseCSV(selectedFile);
    } else {
      toast.error('Por favor, selecione um arquivo CSV válido');
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.type === 'text/csv' || droppedFile.name.endsWith('.csv'))) {
      setFile(droppedFile);
      parseCSV(droppedFile);
    } else {
      toast.error('Por favor, selecione um arquivo CSV válido');
    }
  }, []);

  // Parse entire CSV text handling multi-line quoted fields
  const parseCSVWithMultiline = (text: string): string[][] => {
    const rows: string[][] = [];
    let currentRow: string[] = [];
    let currentField = '';
    let inQuotes = false;
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];
      
      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          // Escaped quote ("") - add single quote to field
          currentField += '"';
          i++;
        } else {
          // Toggle quote mode
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        // Field separator (only outside quotes)
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (char === '\r' && nextChar === '\n' && !inQuotes) {
        // Windows line ending (CRLF) - end of row
        currentRow.push(currentField.trim());
        if (currentRow.some(f => f)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
        i++; // Skip \n
      } else if (char === '\n' && !inQuotes) {
        // Unix line ending (LF) - end of row
        currentRow.push(currentField.trim());
        if (currentRow.some(f => f)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
      } else {
        // Regular character - add to field
        currentField += char;
      }
    }
    
    // Handle last row if exists
    if (currentField || currentRow.length > 0) {
      currentRow.push(currentField.trim());
      if (currentRow.some(f => f)) {
        rows.push(currentRow);
      }
    }
    
    return rows;
  };

  // Normalize headers to standard Shopify format
  const normalizeHeaders = (headers: string[]): { normalized: string[]; mapping: Record<string, string> } => {
    const normalized: string[] = [];
    const mapping: Record<string, string> = {};
    
    headers.forEach((header) => {
      const normalizedKey = normalizeHeader(header);
      const standardName = HEADER_MAPPINGS[normalizedKey] || header;
      normalized.push(standardName);
      mapping[header] = standardName;
    });
    
    return { normalized, mapping };
  };

  // Get product handle from row with multiple fallbacks
  const getProductHandle = (row: ShopifyCSVRow, index: number): { handle: string; source: string } => {
    // 1. Try Handle first (standard Shopify)
    if (row.Handle?.trim()) {
      return { handle: row.Handle.trim(), source: 'Handle' };
    }
    
    // 2. Try Title as identifier (slugified)
    if (row.Title?.trim()) {
      const slug = row.Title.trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remove accents
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      return { handle: slug || `product-${index}`, source: 'Title' };
    }
    
    // 3. Try SKU as identifier
    if (row['Variant SKU']?.trim()) {
      return { handle: `sku-${row['Variant SKU'].trim()}`, source: 'SKU' };
    }
    
    // 4. Fallback to index
    return { handle: `product-${index}`, source: 'Index' };
  };

  const parseCSV = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        
        // Use the new multi-line aware parser
        const allRows = parseCSVWithMultiline(text);
        
        if (allRows.length === 0) {
          toast.error('Arquivo CSV vazio');
          return;
        }
        
        const rawHeaders = allRows[0];
        const { normalized: headers, mapping: headerMapping } = normalizeHeaders(rawHeaders);
        
        console.log('📊 CSV Parse Debug:');
        console.log('Raw headers:', rawHeaders);
        console.log('Normalized headers:', headers);
        console.log('Total rows parsed (including header):', allRows.length);
        
        // Check for Handle column
        const hasHandleColumn = headers.includes('Handle');
        let emptyHandleCount = 0;
        
        const data: ShopifyCSVRow[] = [];
        for (let i = 1; i < allRows.length; i++) {
          const values = allRows[i];
          const row: Record<string, string> = {};
          headers.forEach((header, index) => {
            row[header] = values[index] || '';
          });
          
          // Count empty handles
          if (!row.Handle?.trim()) {
            emptyHandleCount++;
          }
          
          data.push(row as unknown as ShopifyCSVRow);
        }

        console.log('Total data rows:', data.length);
        console.log('Empty Handle count:', emptyHandleCount);
        console.log('First 3 rows:', data.slice(0, 3));

        setCsvData(data);
        const products = groupRowsIntoProducts(data);
        
        console.log('Grouped products:', products.length);
        console.log('Products sample:', products.slice(0, 5).map(p => ({ handle: p.handle, title: p.title, variants: p.variants.length, rows: p.rowCount })));
        
        // Calculate stats
        const stats: CSVParseStats = {
          totalLines: data.length,
          uniqueProducts: products.length,
          totalVariants: products.reduce((acc, p) => acc + Math.max(p.variants.length, 1), 0),
          detectedColumns: headers,
          hasHandleColumn,
          emptyHandleCount,
        };
        
        setParseStats(stats);
        setParsedProducts(products);
        setSelectedProducts(new Set(products.map(p => p.handle)));
        setStep('preview');
      } catch (error) {
        console.error('Error parsing CSV:', error);
        toast.error('Erro ao processar o arquivo CSV');
      }
    };
    reader.readAsText(file, 'UTF-8');
  };

  const groupRowsIntoProducts = (rows: ShopifyCSVRow[]): ParsedProduct[] => {
    const productMap = new Map<string, ParsedProduct>();
    const handleSources = new Map<string, string>();

    rows.forEach((row, index) => {
      const { handle, source } = getProductHandle(row, index);
      
      if (!productMap.has(handle)) {
        const status = (row.Status?.toLowerCase() || 'draft') as 'active' | 'draft' | 'archived';
        
        handleSources.set(handle, source);
        
        productMap.set(handle, {
          handle,
          title: row.Title || '',
          description: row['Body (HTML)'] || '',
          vendor: row.Vendor || '',
          productType: row.Type || '',
          tags: row.Tags ? row.Tags.split(',').map(t => t.trim()) : [],
          status: ['active', 'draft', 'archived'].includes(status) ? status : 'draft',
          price: parseFloat(row['Variant Price']) || 0,
          compareAtPrice: row['Variant Compare At Price'] ? parseFloat(row['Variant Compare At Price']) : null,
          costPerItem: row['Cost per item'] ? parseFloat(row['Cost per item']) : null,
          sku: row['Variant SKU'] || null,
          barcode: row['Variant Barcode'] || null,
          quantity: parseInt(row['Variant Inventory Qty']) || 0,
          weight: row['Variant Grams'] ? parseFloat(row['Variant Grams']) : null,
          weightUnit: row['Variant Weight Unit'] || 'g',
          requiresShipping: row['Variant Requires Shipping']?.toLowerCase() !== 'false',
          seoTitle: row['SEO Title'] || null,
          seoDescription: row['SEO Description'] || null,
          images: [],
          variants: [],
          rowCount: 0,
        });
      }

      const product = productMap.get(handle)!;
      product.rowCount++;

      // Add image if present
      if (row['Image Src']) {
        const existingImage = product.images.find(img => img.url === row['Image Src']);
        if (!existingImage) {
          product.images.push({
            url: row['Image Src'],
            altText: row['Image Alt Text'] || null,
            position: parseInt(row['Image Position']) || product.images.length,
          });
        }
      }

      // Add variant if has option values
      if (row['Option1 Value']) {
        product.variants.push({
          title: [row['Option1 Value'], row['Option2 Value'], row['Option3 Value']]
            .filter(Boolean)
            .join(' / ') || 'Padrão',
          sku: row['Variant SKU'] || null,
          price: parseFloat(row['Variant Price']) || product.price,
          compareAtPrice: row['Variant Compare At Price'] ? parseFloat(row['Variant Compare At Price']) : null,
          quantity: parseInt(row['Variant Inventory Qty']) || 0,
          option1: row['Option1 Value'] || null,
          option2: row['Option2 Value'] || null,
          option3: row['Option3 Value'] || null,
        });
      }
    });

    return Array.from(productMap.values());
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedProducts(new Set(parsedProducts.map(p => p.handle)));
    } else {
      setSelectedProducts(new Set());
    }
  };

  const handleSelectProduct = (handle: string, checked: boolean) => {
    const updated = new Set(selectedProducts);
    if (checked) {
      updated.add(handle);
    } else {
      updated.delete(handle);
    }
    setSelectedProducts(updated);
  };

  const handleImport = async () => {
    const productsToImport = parsedProducts.filter(p => selectedProducts.has(p.handle));
    if (productsToImport.length === 0) {
      toast.error('Selecione pelo menos um produto para importar');
      return;
    }

    setIsImporting(true);
    setStep('importing');
    setErrors([]);
    setImportedCount(0);
    setImportProgress(0);

    const importErrors: ImportError[] = [];

    try {
      // Stage 1: Batch insert all products (33%)
      setImportProgress(10);
      
      const productsData = productsToImport.map(product => ({
        title: product.title || 'Produto sem nome',
        description: product.description,
        status: product.status,
        vendor: product.vendor,
        product_type: product.productType,
        tags: product.tags.length > 0 ? product.tags : null,
        sku: product.sku,
        barcode: product.barcode,
        track_quantity: true,
        quantity: product.quantity,
        price: product.price,
        compare_at_price: product.compareAtPrice,
        cost_per_item: product.costPerItem,
        weight: product.weight,
        weight_unit: product.weightUnit,
        requires_shipping: product.requiresShipping,
        seo_title: product.seoTitle,
        seo_description: product.seoDescription,
        handle: product.handle,
      }));

      const { data: createdProducts, error: productsError } = await supabase
        .from('products')
        .insert(productsData)
        .select('id, handle');

      if (productsError) {
        throw new Error(`Erro ao inserir produtos: ${productsError.message}`);
      }

      if (!createdProducts || createdProducts.length === 0) {
        throw new Error('Nenhum produto foi criado');
      }

      setImportProgress(33);
      setImportedCount(createdProducts.length);

      // Create handle -> id mapping
      const handleToId = new Map(createdProducts.map(p => [p.handle, p.id]));

      // Stage 2: Batch insert all images (66%)
      const allImages = productsToImport.flatMap(product => 
        product.images.map(img => ({
          product_id: handleToId.get(product.handle),
          url: img.url,
          alt_text: img.altText,
          position: img.position,
        }))
      ).filter(img => img.product_id);

      if (allImages.length > 0) {
        const { error: imagesError } = await supabase
          .from('product_images')
          .insert(allImages);

        if (imagesError) {
          console.error('Erro ao inserir imagens:', imagesError);
          importErrors.push({
            row: 0,
            message: `Aviso: Algumas imagens não foram importadas: ${imagesError.message}`,
          });
        }
      }

      setImportProgress(66);

      // Stage 3: Batch insert all variants (100%)
      const allVariants = productsToImport.flatMap(product =>
        product.variants.map(v => ({
          product_id: handleToId.get(product.handle),
          title: v.title,
          sku: v.sku,
          price: v.price,
          compare_at_price: v.compareAtPrice,
          quantity: v.quantity,
          option1: v.option1,
          option2: v.option2,
          option3: v.option3,
        }))
      ).filter(v => v.product_id);

      if (allVariants.length > 0) {
        const { error: variantsError } = await supabase
          .from('product_variants')
          .insert(allVariants);

        if (variantsError) {
          console.error('Erro ao inserir variantes:', variantsError);
          importErrors.push({
            row: 0,
            message: `Aviso: Algumas variantes não foram importadas: ${variantsError.message}`,
          });
        }
      }

      setImportProgress(100);
      setErrors(importErrors);
      setIsImporting(false);
      setStep('complete');

      toast.success(`${createdProducts.length} produto(s) importado(s) em tempo recorde! 🚀`);

    } catch (error) {
      console.error('Erro na importação batch:', error);
      setErrors([{
        row: 0,
        message: (error as Error).message,
      }]);
      setIsImporting(false);
      setStep('complete');
      toast.error('Erro ao importar produtos');
    }
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  // Detect if there might be a problem with the CSV
  const hasPotentialProblem = parseStats && 
    parseStats.totalLines === parseStats.uniqueProducts && 
    parseStats.totalLines > 5;

  const hasHandleProblem = parseStats && 
    !parseStats.hasHandleColumn || 
    (parseStats && parseStats.emptyHandleCount > parseStats.totalLines * 0.5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button type="button" variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Importar produtos</h1>
          <p className="text-muted-foreground">Importe produtos de um arquivo CSV no formato Shopify</p>
        </div>
      </div>

      {step === 'upload' && (
        <Card>
          <CardContent className="pt-6">
            <div
              className={cn(
                "border-2 border-dashed rounded-lg p-12 transition-colors",
                "hover:border-primary/50 hover:bg-muted/50"
              )}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
            >
              <div className="flex flex-col items-center justify-center text-center">
                <div className="p-4 bg-muted rounded-full mb-4">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">Arraste seu arquivo CSV aqui</h3>
                <p className="text-muted-foreground mb-4">
                  Ou clique para selecionar um arquivo
                </p>
                <label>
                  <input
                    type="file"
                    accept=".csv"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <Button variant="outline" asChild>
                    <span>
                      <FileText className="h-4 w-4 mr-2" />
                      Selecionar arquivo CSV
                    </span>
                  </Button>
                </label>
                <p className="text-xs text-muted-foreground mt-4">
                  Suporta o formato padrão de exportação CSV da Shopify
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 'preview' && parsedProducts.length > 0 && parseStats && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FileSpreadsheet className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{parseStats.totalLines}</p>
                    <p className="text-sm text-muted-foreground">Linhas no CSV</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Package className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{parseStats.uniqueProducts}</p>
                    <p className="text-sm text-muted-foreground">Produtos únicos</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Layers className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{parseStats.totalVariants}</p>
                    <p className="text-sm text-muted-foreground">Total de variantes</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Bar - Import Button at Top */}
          <div className="flex justify-between items-center bg-background sticky top-0 z-10 py-3 border-b">
            <Button variant="outline" onClick={() => {
              setStep('upload');
              setFile(null);
              setCsvData([]);
              setParsedProducts([]);
              setParseStats(null);
            }}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            <Button 
              onClick={handleImport}
              disabled={selectedProducts.size === 0}
              size="lg"
            >
              Importar {selectedProducts.size} produto(s)
            </Button>
          </div>

          {/* Warnings */}
          {hasPotentialProblem && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Atenção:</strong> O número de produtos ({parseStats.uniqueProducts}) é igual ao número de linhas ({parseStats.totalLines}). 
                Isso pode indicar que o campo "Handle" está vazio ou incorreto no CSV, fazendo com que cada linha seja tratada como um produto separado.
              </AlertDescription>
            </Alert>
          )}

          {hasHandleProblem && !hasPotentialProblem && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {!parseStats.hasHandleColumn 
                  ? 'O CSV não possui a coluna "Handle". Os produtos foram agrupados pelo título.'
                  : `${parseStats.emptyHandleCount} linhas têm o campo "Handle" vazio. Os produtos foram agrupados pelo título ou SKU.`
                }
              </AlertDescription>
            </Alert>
          )}

          {/* Debug Info Collapsible */}
          <Collapsible open={showDebug} onOpenChange={setShowDebug}>
            <CollapsibleTrigger asChild>
              <Button variant="outline" size="sm" className="w-full justify-between">
                <span>Debug: Ver detalhes do parsing</span>
                <ChevronDown className={cn("h-4 w-4 transition-transform", showDebug && "rotate-180")} />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <Card>
                <CardContent className="pt-4 space-y-4">
                  <div>
                    <p className="text-sm font-medium mb-1">Colunas detectadas ({parseStats.detectedColumns.length}):</p>
                    <div className="flex flex-wrap gap-1">
                      {parseStats.detectedColumns.slice(0, 20).map((col, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {col}
                        </Badge>
                      ))}
                      {parseStats.detectedColumns.length > 20 && (
                        <Badge variant="outline" className="text-xs">
                          +{parseStats.detectedColumns.length - 20} mais
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Primeiras 3 linhas do CSV:</p>
                    <pre className="text-xs bg-muted p-2 rounded overflow-x-auto max-h-40">
                      {JSON.stringify(csvData.slice(0, 3), null, 2)}
                    </pre>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Produtos agrupados (primeiros 5):</p>
                    <pre className="text-xs bg-muted p-2 rounded overflow-x-auto max-h-40">
                      {JSON.stringify(parsedProducts.slice(0, 5).map(p => ({
                        handle: p.handle,
                        title: p.title,
                        variants: p.variants.length,
                        images: p.images.length,
                        rowCount: p.rowCount
                      })), null, 2)}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            </CollapsibleContent>
          </Collapsible>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Produtos para importar</span>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    {selectedProducts.size} selecionado(s)
                  </Badge>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedProducts.size === parsedProducts.length}
                          onCheckedChange={handleSelectAll}
                        />
                      </TableHead>
                      <TableHead>Produto</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Fornecedor</TableHead>
                      <TableHead>Preço</TableHead>
                      <TableHead>Variantes</TableHead>
                      <TableHead>Imagens</TableHead>
                      <TableHead>Linhas</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedProducts.map((product) => (
                      <TableRow key={product.handle}>
                        <TableCell>
                          <Checkbox
                            checked={selectedProducts.has(product.handle)}
                            onCheckedChange={(checked) => 
                              handleSelectProduct(product.handle, checked as boolean)
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{product.title || 'Sem título'}</p>
                            <p className="text-xs text-muted-foreground truncate max-w-[200px]">{product.handle}</p>
                          </div>
                        </TableCell>
                        <TableCell>{product.productType || '-'}</TableCell>
                        <TableCell>{product.vendor || '-'}</TableCell>
                        <TableCell>{formatPrice(product.price)}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {product.variants.length || 1}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {product.images.length}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {product.rowCount}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

        </>
      )}

      {step === 'importing' && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
              <h3 className="text-lg font-medium mb-2">Importando produtos...</h3>
              <p className="text-muted-foreground mb-4">
                {importedCount} de {selectedProducts.size} produtos importados
              </p>
              <div className="w-full max-w-md">
                <Progress value={importProgress} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 'complete' && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center py-12">
              {errors.length === 0 ? (
                <>
                  <div className="p-4 bg-green-100 rounded-full mb-4">
                    <Check className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-lg font-medium mb-2">Importação concluída!</h3>
                  <p className="text-muted-foreground mb-6">
                    {importedCount} produto(s) importado(s) com sucesso
                  </p>
                </>
              ) : (
                <>
                  <div className="p-4 bg-yellow-100 rounded-full mb-4">
                    <AlertTriangle className="h-8 w-8 text-yellow-600" />
                  </div>
                  <h3 className="text-lg font-medium mb-2">Importação concluída com erros</h3>
                  <p className="text-muted-foreground mb-4">
                    {importedCount} importado(s), {errors.length} erro(s)
                  </p>
                  <div className="w-full max-w-md bg-red-50 rounded-lg p-4 mb-6">
                    {errors.map((error, index) => (
                      <p key={index} className="text-sm text-red-700">
                        {error.message}
                      </p>
                    ))}
                  </div>
                </>
              )}
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => {
                  setStep('upload');
                  setFile(null);
                  setCsvData([]);
                  setParsedProducts([]);
                  setParseStats(null);
                  setErrors([]);
                }}>
                  Importar mais
                </Button>
                <Button onClick={onComplete}>
                  Ver produtos
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
