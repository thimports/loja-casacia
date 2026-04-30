import { useState } from "react";
import { Plus, Minus, Trash2, Tag, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";
import { useCheckout } from "@/contexts/CheckoutContext";
import { products, Product } from "@/data/products";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

const CLOTHING_SIZES = ['PP', 'P', 'M', 'G', 'GG'];
const FOOTWEAR_SIZES = ['34', '35', '36', '37', '38', '39', '40', '41', '42', '43'];

const getSizesForProduct = (category: string) => {
  return category === 'chinelos' ? FOOTWEAR_SIZES : CLOTHING_SIZES;
};

export const CartDrawer = () => {
  const navigate = useNavigate();
  const [sizeDialogOpen, setSizeDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  
  // Safely get cart context - return null if not available
  let cartContext;
  let checkoutContext;
  try {
    cartContext = useCart();
    checkoutContext = useCheckout();
  } catch (error) {
    console.warn('CartDrawer: Context not available yet');
    return null;
  }

  const {
    items,
    isOpen,
    closeCart,
    removeFromCart,
    updateQuantity,
    totalItems,
    totalPrice,
    totalOriginalPrice,
    totalDiscount,
    addToCart,
  } = cartContext;

  const { couponCode, couponDiscount, removeCoupon } = checkoutContext;

  const formatPrice = (price: number) => {
    return price.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  // Get suggested products (not in cart)
  const cartProductIds = items.map((item) => item.product.id);
  const suggestedProducts = products.filter((p) => !cartProductIds.includes(p.id));

  const handleSuggestedProductClick = (product: Product) => {
    setSelectedProduct(product);
    setSelectedSize(null);
    setSizeDialogOpen(true);
  };

  const handleConfirmAddToCart = () => {
    if (selectedProduct && selectedSize) {
      addToCart(selectedProduct, 1, selectedSize);
      toast.success(`${selectedProduct.name} (${selectedSize}) adicionado à Sacola!`);
      setSizeDialogOpen(false);
      setSelectedProduct(null);
      setSelectedSize(null);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0 bg-background h-full max-h-screen">
        {/* Header */}
        <SheetHeader className="px-4 py-4 border-b border-border flex-shrink-0">
          <div className="flex items-center justify-between w-full">
            <SheetTitle className="text-sm font-semibold uppercase tracking-[0.15em]">
              Sacola ({totalItems})
            </SheetTitle>
          </div>
        </SheetHeader>

        {/* Cart Content */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground px-4">
              <p className="text-base">sua Sacola está vazia</p>
              <p className="text-sm mt-2 text-center">adicione produtos para continuar</p>
            </div>
          ) : (
            <div className="p-4 space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.size || 'no-size'}`}
                  className="flex gap-3 pb-4 border-b border-border"
                >
                  {/* Product Image */}
                  <div className="w-24 h-32 bg-muted overflow-hidden flex-shrink-0">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-muted-foreground uppercase tracking-wider">
                      {item.product.brand}
                    </p>
                    <h3 className="text-sm font-medium text-foreground line-clamp-2 mt-1">
                      {item.product.name}
                    </h3>
                    {item.size && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Tamanho: <span className="font-medium text-foreground">{item.size}</span>
                      </p>
                    )}
                    <p className="text-sm font-semibold text-foreground mt-2">
                      {formatPrice(item.product.price)}
                    </p>

                    {/* Quantity Controls */}
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-border">
                        <button
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity - 1, item.size)
                          }
                          className="p-2 hover:bg-muted transition-colors"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-sm w-8 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity + 1, item.size)
                          }
                          className="p-2 hover:bg-muted transition-colors"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.product.id, item.size)}
                        className="text-xs text-muted-foreground underline hover:text-foreground transition-colors"
                      >
                        remover
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Suggestions Section */}
          {suggestedProducts.length > 0 && (
            <div className="p-4 border-t border-border">
              <h3 className="text-xs font-semibold uppercase tracking-[0.15em] mb-4 text-foreground">
                você também pode gostar
              </h3>
              <div 
                onTouchStart={(e) => e.stopPropagation()}
                onTouchMove={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                className="touch-pan-x"
              >
                <Carousel
                  opts={{
                    dragFree: true,
                    containScroll: "trimSnaps",
                    align: "start",
                    watchDrag: true,
                  }}
                  className="w-full"
                >
                  <CarouselContent className="-ml-2">
                    {suggestedProducts.map((product) => (
                      <CarouselItem key={product.id} className="pl-2 basis-[120px]">
                        <div>
                          <div className="w-full aspect-[3/4] bg-muted overflow-hidden mb-2 flex-shrink-0 flex items-center justify-center">
                            <img
                              src={product.images?.[0] || product.image}
                              alt={product.name}
                              className="max-w-full max-h-full object-contain"
                              loading="lazy"
                            />
                          </div>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                            {product.brand}
                          </p>
                          <h4 className="text-xs font-medium line-clamp-1 text-foreground mt-0.5">
                            {product.name}
                          </h4>
                          <p className="text-xs font-semibold text-foreground mt-1">
                            {formatPrice(product.price)}
                          </p>
                          <button
                            onClick={() => handleSuggestedProductClick(product)}
                            className="mt-2 text-[10px] font-medium text-foreground underline hover:no-underline transition-colors"
                          >
                            adicionar
                          </button>
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                </Carousel>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-border p-4 space-y-3 bg-background flex-shrink-0">
          {/* Coupon Applied */}
          {couponCode && (
            <div className="flex items-center justify-between bg-primary/10 p-2 rounded-lg">
              <div className="flex items-center gap-1.5">
                <Tag className="w-3 h-3 text-primary" />
                <span className="text-xs font-medium text-primary">{couponCode}</span>
                <span className="text-[10px] text-muted-foreground">(-{couponDiscount}%)</span>
              </div>
              <button
                onClick={removeCoupon}
                className="text-[10px] text-destructive hover:underline"
              >
                Remover
              </button>
            </div>
          )}

          {/* Subtotal and PIX Discount */}
          {items.length > 0 && (
            <div className="space-y-1 pb-3 border-b border-border">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">subtotal</span>
                <span className="text-foreground">
                  {formatPrice(couponCode ? totalPrice - (totalPrice * couponDiscount) / 100 : totalPrice)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-accent font-medium">desconto pix (5%)</span>
                <span className="text-accent font-medium">
                  -{formatPrice((couponCode ? totalPrice - (totalPrice * couponDiscount) / 100 : totalPrice) * 0.05)}
                </span>
              </div>
            </div>
          )}

          {/* Coupon Discount */}
          {couponCode && items.length > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-primary font-medium">cupom ({couponCode})</span>
              <span className="text-primary font-medium">
                -{formatPrice((totalPrice * couponDiscount) / 100)}
              </span>
            </div>
          )}

          {/* Total */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground uppercase tracking-wider">total</span>
            <span className="text-lg font-semibold text-foreground">
              {formatPrice((couponCode ? totalPrice - (totalPrice * couponDiscount) / 100 : totalPrice) * 0.95)}
            </span>
          </div>

          {/* Buttons */}
          <div className="space-y-2">
            <button
              onClick={() => {
                closeCart();
                navigate("/checkout");
              }}
              disabled={items.length === 0}
              className="w-full py-3 bg-[#D19950] text-white text-sm font-semibold uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity rounded-full"
            >
              finalizar compra
            </button>
            <button
              onClick={() => {
                closeCart();
                navigate("/colecao");
              }}
              className="w-full py-3 border border-foreground text-foreground text-sm font-semibold uppercase tracking-wider hover:bg-foreground hover:text-background transition-colors rounded-full"
            >
              continuar comprando
            </button>
          </div>
        </div>
      </SheetContent>

      {/* Size Selection Dialog */}
      <Dialog open={sizeDialogOpen} onOpenChange={setSizeDialogOpen}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden">
          <DialogHeader className="p-4 pb-2">
            <DialogTitle className="text-sm font-semibold uppercase tracking-wider">
              Selecione o tamanho
            </DialogTitle>
          </DialogHeader>
          
          {selectedProduct && (
            <div className="p-4 pt-0 space-y-4">
              {/* Product Info */}
              <div className="flex gap-3">
                <div className="w-16 h-20 bg-muted overflow-hidden flex-shrink-0">
                  <img
                    src={selectedProduct.images?.[0] || selectedProduct.image}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                    {selectedProduct.brand}
                  </p>
                  <h4 className="text-sm font-medium line-clamp-2 text-foreground mt-0.5">
                    {selectedProduct.name}
                  </h4>
                  <p className="text-sm font-semibold text-foreground mt-1">
                    {formatPrice(selectedProduct.price)}
                  </p>
                </div>
              </div>

              {/* Size Grid */}
              <div className="grid grid-cols-5 gap-2">
                {getSizesForProduct(selectedProduct.category).map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-2 text-xs font-medium border transition-colors ${
                      selectedSize === size
                        ? "border-foreground bg-foreground text-background"
                        : "border-border text-foreground hover:border-foreground"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>

              {/* Confirm Button */}
              <button
                onClick={handleConfirmAddToCart}
                disabled={!selectedSize}
                className="w-full py-3 bg-foreground text-background text-sm font-semibold uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity rounded-full"
              >
                adicionar à Sacola
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Sheet>
  );
};
