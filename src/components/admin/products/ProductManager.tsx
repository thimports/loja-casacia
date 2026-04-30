import React, { useState } from 'react';
import { Product, ProductVariant } from '@/types/product';
import { ProductList } from './ProductList';
import { ProductEditor } from './ProductEditor';
import { ProductCSVImport } from './ProductCSVImport';
import { useProducts } from '@/hooks/useProducts';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

type View = 'list' | 'editor' | 'import';

export const ProductManager: React.FC = () => {
  const { products, isLoading, createProduct, updateProduct, deleteProduct, deleteProducts, fetchProducts } = useProducts();
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [productsToDelete, setProductsToDelete] = useState<string[]>([]);

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setCurrentView('editor');
  };

  const handleAddNew = () => {
    setSelectedProduct(null);
    setCurrentView('editor');
  };

  const handleImportCSV = () => {
    setCurrentView('import');
  };

  const handleBack = () => {
    setSelectedProduct(null);
    setCurrentView('list');
    fetchProducts();
  };

  const handleSave = async (
    productData: Partial<Product>,
    newImages?: File[],
    imagesToDelete?: string[],
    variants?: Partial<ProductVariant>[]
  ) => {
    if (selectedProduct) {
      await updateProduct(selectedProduct.id, productData, newImages, imagesToDelete, variants);
    } else {
      await createProduct(productData, newImages, variants);
    }
    handleBack();
  };

  const handleDelete = (productId: string) => {
    setProductToDelete(productId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteSelected = (productIds: string[]) => {
    setProductsToDelete(productIds);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (productToDelete) {
      await deleteProduct(productToDelete);
      setProductToDelete(null);
    } else if (productsToDelete.length > 0) {
      await deleteProducts(productsToDelete);
      setProductsToDelete([]);
    }
    setDeleteDialogOpen(false);
    
    if (currentView === 'editor') {
      handleBack();
    }
  };

  const handleEditorDelete = () => {
    if (selectedProduct) {
      handleDelete(selectedProduct.id);
    }
  };

  return (
    <>
      {currentView === 'list' && (
        <ProductList
          products={products}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onDeleteSelected={handleDeleteSelected}
          onAddNew={handleAddNew}
          onImportCSV={handleImportCSV}
        />
      )}

      {currentView === 'editor' && (
        <ProductEditor
          product={selectedProduct}
          onSave={handleSave}
          onDelete={selectedProduct ? handleEditorDelete : undefined}
          onBack={handleBack}
          isLoading={isLoading}
        />
      )}

      {currentView === 'import' && (
        <ProductCSVImport
          onBack={handleBack}
          onComplete={handleBack}
        />
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {productsToDelete.length > 0 
                ? `Excluir ${productsToDelete.length} produto(s)?` 
                : 'Excluir produto?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O(s) produto(s) e todas as suas imagens e variantes serão permanentemente excluídos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => {
              setProductToDelete(null);
              setProductsToDelete([]);
            }}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
