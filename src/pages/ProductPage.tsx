import { useEffect, useState, useRef } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductReviews } from "@/components/ProductReviews";
import { ProductUrgency } from "@/components/ProductUrgency";
import { ProductImageGallery } from "@/components/product/ProductImageGallery";
import { MobileProductGallery } from "@/components/product/MobileProductGallery";

import { HtmlDescription } from "@/components/product/HtmlDescription";
import { useStoreProducts, useStoreProduct } from "@/hooks/useStoreProducts";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ChevronDown, ChevronUp, Heart, Share2, Truck, RotateCcw, CreditCard, ArrowDown } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useToast } from "@/hooks/use-toast";
import { useProductTracking } from "@/hooks/useProductTracking";
import { useClickHeatmap } from "@/hooks/useClickHeatmap";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(price);
};

const availableSizes = ['PP', 'P', 'M', 'G', 'GG'];

const ProductPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products } = useStoreProducts();
  const { product, isLoading } = useStoreProduct(slug);
  const { addToCart, openCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { toast } = useToast();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [isSizeDrawerOpen, setIsSizeDrawerOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [showStickyButton, setShowStickyButton] = useState(false);
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({
    description: true,
    shipping: false,
    payment: false,
    returns: false
  });
  
  const mainButtonRef = useRef<HTMLButtonElement>(null);
  const productRef = useRef<HTMLDivElement>(null);
  
  // Product tracking hooks
  const productTrackingOptions = product ? { productSlug: product.slug, productName: product.name } : { productSlug: '', productName: '' };
  useProductTracking(productTrackingOptions);
  useClickHeatmap({ ...productTrackingOptions, enabled: !!product });

  useEffect(() => {
    const handleScroll = () => {
      if (mainButtonRef.current) {
        const buttonRect = mainButtonRef.current.getBoundingClientRect();
        setShowStickyButton(buttonRect.bottom < 0);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Special product redirect constants
  const PLANTA_SORTE_PRODUCT_ID = "23cd769a-9ed9-4c1f-92b5-336685d6012f";
  const PLANTA_SORTE_CHECKOUT_URL = "https://seguro.amaleloja.com/api/public/shopify?product=894045548521&store=8940";

  const handleAddToCart = () => {
    if (!product) return;
    
    // Se for o produto Planta da Sorte, redirecionar para checkout externo
    if (product.id === PLANTA_SORTE_PRODUCT_ID) {
      window.location.href = PLANTA_SORTE_CHECKOUT_URL;
      return;
    }
    
    addToCart({
      id: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      originalPrice: product.originalPrice,
      price: product.price,
      discount: product.discount,
      installments: product.installments,
      image: product.image,
      images: product.images,
      description: product.description,
      items: product.items,
      category: product.category,
    }, 1, selectedSize || undefined);
    openCart();
  };

  const handleBuyNow = () => {
    if (!product) return;
    
    addToCart({
      id: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      originalPrice: product.originalPrice,
      price: product.price,
      discount: product.discount,
      installments: product.installments,
      image: product.image,
      images: product.images,
      description: product.description,
      items: product.items,
      category: product.category,
    }, 1, selectedSize || undefined);
    navigate('/checkout');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product?.name,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "link copiado!",
        description: "link do produto copiado para a área de transferência.",
      });
    }
  };

  const handleWishlist = () => {
    if (!product) return;
    
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      toast({
        title: "removido dos favoritos",
        description: `${product.name} foi removido dos favoritos.`,
      });
    } else {
      addToWishlist({
        id: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        originalPrice: product.originalPrice,
        price: product.price,
        discount: product.discount,
        installments: product.installments,
        image: product.image,
        images: product.images,
        description: product.description,
        items: product.items,
        category: product.category,
      });
      toast({
        title: "adicionado aos favoritos!",
        description: `${product.name} foi adicionado aos favoritos.`,
      });
    }
  };

  const relatedProducts = products
    .filter(p => p.id !== product?.id && p.category === product?.category)
    .slice(0, 4);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center px-4">
          <h1 className="text-xl font-medium mb-2">Produto não encontrado</h1>
          <p className="text-muted-foreground text-sm mb-4">
            O produto que você está procurando não existe ou foi removido.
          </p>
          <Link to="/" className="text-sm underline hover:text-foreground/80">
            Voltar para a página inicial
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  // Mobile layout
  if (isMobile) {
    return (
      <div className="min-h-screen flex flex-col bg-background pb-20">
        <Header />
        
        <main className="flex-1">
          {/* Mobile Gallery */}
          <MobileProductGallery 
            images={product.images} 
            productName={product.name}
            discount={product.discount}
          />
          
          {/* Product Info */}
          <div className="px-4 py-4" ref={productRef}>
            {/* Sold Badge + Reviews Rating */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <span className="text-foreground font-medium">Novo</span>
                <span>|</span>
                <span>{Math.floor(1500 + (product.id.charCodeAt(0) * 17) % 800)} Vendidos</span>
              </div>
              
              {/* Reviews Rating */}
              <button
                onClick={() => {
                  const reviewsSection = document.getElementById('product-reviews');
                  if (reviewsSection) {
                    reviewsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                className="flex items-center gap-1.5"
              >
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg
                      key={star}
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="#facc15"
                      className="w-3.5 h-3.5"
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  ))}
                </div>
                <span className="text-[11px] text-muted-foreground">
                  350 avaliações
                </span>
              </button>
            </div>

            {/* Title */}
            <h1 className="text-[22px] font-medium text-foreground leading-tight mb-8">
              {product.name}
            </h1>

            {/* Price - Layout com label "Preço:" */}
            <div className="flex items-center gap-4 mb-10">
              {/* Label à esquerda */}
              <span className="text-lg text-muted-foreground">Preço:</span>
              
              {/* Bloco de preços à direita */}
              <div className="flex-1">
                {/* Preço Original com "DE" */}
                {product.originalPrice > product.price && (
                  <div className="mb-0.5">
                    <span className="text-sm text-muted-foreground">DE </span>
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                  </div>
                )}
                
                {/* Preço Atual + Badge de Desconto - mesma linha */}
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[28px] font-bold text-foreground leading-none">
                    {formatPrice(product.price)}
                  </span>
                  {product.discount > 0 && (
                    <span className="inline-flex items-center gap-0.5 bg-[#D4A855] text-white text-sm font-semibold px-2 py-0.5 rounded">
                      <ArrowDown size={14} strokeWidth={2.5} />
                      {product.discount}%
                    </span>
                  )}
                </div>
                
                {/* Parcelamento */}
                <p className="text-[15px] text-foreground mb-2">
                  Em até 12x de{" "}
                  <span className="font-bold text-[#D4A855]">
                    {formatPrice(product.price / 12)}
                  </span>
                </p>
                
                {/* Badge de Economia */}
                {product.originalPrice > product.price && (
                  <div className="mb-2">
                    <span className="inline-block bg-[#D4A855] text-white text-sm font-bold px-3 py-1 rounded-full">
                      {formatPrice(product.originalPrice - product.price)} de desconto
                    </span>
                  </div>
                )}
                
                {/* Badge PIX */}
                <div className="inline-flex items-center gap-1.5 bg-[#0086ff]/10 text-[#0086ff] px-3 py-1.5 rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="#0086ff" className="w-4 h-4">
                    <path d="M242.4 292.5C247.8 287.1 257.1 287.1 262.5 292.5L339.5 369.5C353.7 383.7 372.6 391.5 392.6 391.5H407.7L310.6 488.6C280.3 518.1 231.1 518.1 200.8 488.6L103.3 391.2H112.6C132.6 391.2 151.5 383.4 165.7 369.2L242.4 292.5zM262.5 218.9C256.1 224.4 247.9 224.5 242.4 218.9L165.7 142.2C151.5 127.1 132.6 120.2 112.6 120.2H103.3L200.7 22.76C231.1-7.586 280.3-7.586 310.6 22.76L407.8 119.9H392.6C372.6 119.9 353.7 127.7 339.5 141.9L262.5 218.9zM112.6 142.7C126.4 142.7 139.1 148.3 149.7 158.1L226.4 234.8C233.6 241.1 243 245.6 252.5 245.6C261.9 245.6 271.3 241.1 278.5 234.8L355.5 157.8C365.3 148.1 378.8 142.5 392.6 142.5H430.3L488.6 200.8C518.9 231.1 518.9 280.3 488.6 310.6L430.3 368.9H392.6C378.8 368.9 365.3 363.3 355.5 353.5L278.5 276.5C264.6 262.6 240.3 262.6 226.4 276.6L149.7 353.2C139.1 363 126.4 368.6 112.6 368.6H80.78L22.76 310.6C-7.586 280.3-7.586 231.1 22.76 200.8L80.78 142.7H112.6z"/>
                  </svg>
                  <span className="text-sm">
                    Até <span className="font-bold">10% OFF</span> no PIX
                  </span>
                </div>
              </div>
            </div>

            {/* Add to Cart Button */}
            <button 
              ref={mainButtonRef}
              onClick={handleAddToCart} 
              className="w-full py-4 mb-5 bg-[#D19950] text-white text-[17px] font-bold uppercase tracking-[0.15em] hover:opacity-90 transition-opacity rounded-xl"
            >
              COMPRAR AGORA
            </button>

            {/* Seção de Bandeiras de Pagamento */}
            <div className="mb-6">
              {/* Parte Superior - Ícone + Texto */}
              <div className="flex items-center justify-center gap-3 mb-3">
                <svg viewBox="0 0 488.636 488.636" className="w-10 h-10 flex-shrink-0">
                  <path fill="#d19950" d="M384.936,125.936c7.1,0,9.1-9.6,2.7-12.5l-249.9-110.8c-15.2-6.8-33.1,0-39.9,15.3l-87.5,196.2 c-6.8,15.2,0,33.1,15.3,39.9l50.4,21.8c6.3,2.8,13.5-1.8,13.5-8.7v-83.3c0-31.9,25.9-57.8,57.8-57.8h237.6V125.936z"/>
                  <path fill="#404040" d="M450.336,153.136h-303.1c-16.9,0-30.6,13.7-30.6,30.6v214.1c0,16.9,13.7,30.6,30.6,30.6h40.7c-1-6-1.5-12.1-1.5-18.3 c0-7,0.7-13.8,1.9-20.5h-32.8v-102.5h286.6v102.4h-32.9c1.2,6.7,1.9,13.5,1.9,20.5c0,6.2-0.5,12.3-1.5,18.3h40.7 c16.9,0,30.6-13.7,30.6-30.6v-214C480.936,166.836,467.236,153.136,450.336,153.136z M442.136,224.036h-286.6v-32.1h286.6V224.036z"/>
                  <path fill="#d19950" d="M298.836,331.436c-43.4,0-78.6,35.2-78.6,78.6s35.2,78.6,78.6,78.6s78.6-35.2,78.6-78.6S342.236,331.436,298.836,331.436z M321.436,441.036c-3.4,4.2-7.9,7-13.1,8.4c-2.3,0.6-3.3,1.8-3.2,4.2c0.1,2.3,0,4.6,0,7c0,2.1-1.1,3.2-3.1,3.2 c-2.5,0.1-5,0.1-7.5,0c-2.2,0-3.2-1.3-3.2-3.4c0-1.7,0-3.4,0-5.1c0-3.7-0.2-3.9-3.8-4.5c-4.6-0.7-9.1-1.8-13.3-3.8 c-3.3-1.6-3.7-2.4-2.7-5.9c0.7-2.6,1.4-5.2,2.2-7.7c0.9-3,1.7-3.3,4.5-1.9c4.7,2.4,9.6,3.8,14.8,4.4c3.3,0.4,6.6,0.1,9.7-1.3 c5.8-2.5,6.7-9.2,1.8-13.2c-1.7-1.4-3.5-2.4-5.5-3.2c-5.1-2.2-10.4-3.9-15.1-6.8c-7.8-4.6-12.7-11-12.1-20.5 c0.6-10.7,6.7-17.3,16.5-20.9c4-1.5,4.1-1.4,4.1-5.6c0-1.4,0-2.9,0-4.3c0.1-3.2,0.6-3.7,3.8-3.8c1,0,2,0,2.9,0 c6.8,0,6.8,0,6.8,6.8c0,4.8,0,4.8,4.8,5.5c3.6,0.6,7.1,1.6,10.5,3.1c1.9,0.8,2.6,2.1,2,4.1c-0.8,2.9-1.6,5.9-2.6,8.7 c-0.9,2.7-1.8,3.1-4.4,1.9c-5.3-2.6-10.8-3.6-16.6-3.3c-1.5,0.1-3,0.3-4.4,0.9c-5,2.2-5.9,7.8-1.6,11.2c2.2,1.7,4.6,3,7.2,4.1 c4.5,1.8,8.9,3.6,13.2,6C327.236,412.636,330.936,429.536,321.436,441.036z"/>
                </svg>
                <p className="text-sm leading-tight">
                  Parcele suas compras<br/>
                  <span className="font-bold text-[#d19950]">nas melhores bandeiras</span>
                </p>
              </div>
              
              {/* Parte Inferior - Ícones das Bandeiras */}
              <div className="flex items-center justify-center gap-2">
                <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/amex.svg?v=4820021115096198109" alt="Amex" className="h-6" />
                <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/boleto.svg?v=14312488300961080651" alt="Boleto" className="h-6" />
                <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/mastercard.svg?v=5325054530245235231" alt="Mastercard" className="h-6" />
                <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/visa.svg?v=4363052815883027950" alt="Visa" className="h-6" />
                <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/elo.svg?v=16013123390887651456" alt="Elo" className="h-6" />
                <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/icon-pix.png?v=7952458606773305251" alt="PIX" className="h-6" />
              </div>
            </div>

            {/* Accordions */}
            <div className="border-t border-border mt-4">
              {/* Description */}
              <button 
                onClick={() => toggleSection('description')}
                className="w-full py-4 flex items-center justify-between text-left border-b border-border"
              >
                <span className="text-xs font-medium uppercase tracking-wider">Descrição</span>
                {expandedSections.description ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {expandedSections.description && (
                <div className="py-4 border-b border-border">
                  <HtmlDescription html={product.description} />
                </div>
              )}

              {/* Shipping */}
              <button 
                onClick={() => toggleSection('shipping')}
                className="w-full py-4 flex items-center justify-between text-left border-b border-border"
              >
                <div className="flex items-center gap-2">
                  <Truck size={16} className="text-[#D19950]" />
                  <span className="text-xs font-medium uppercase tracking-wider">Frete Grátis</span>
                </div>
                {expandedSections.shipping ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {expandedSections.shipping && (
                <div className="py-4 text-sm text-muted-foreground border-b border-border">
                  <p>Enviamos para todo o Brasil com frete grátis!</p>
                  <p className="mt-2">Prazo de entrega: 3 a 10 dias úteis após confirmação do pagamento.</p>
                </div>
              )}

              {/* Payment */}
              <button 
                onClick={() => toggleSection('payment')}
                className="w-full py-4 flex items-center justify-between text-left border-b border-border"
              >
                <div className="flex items-center gap-2">
                  <CreditCard size={16} className="text-[#D19950]" />
                  <span className="text-xs font-medium uppercase tracking-wider">Formas de Pagamento</span>
                </div>
                {expandedSections.payment ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {expandedSections.payment && (
                <div className="py-4 text-sm text-muted-foreground border-b border-border">
                  <p>• Pix com 10% de desconto</p>
                  <p>• Cartão de crédito em até 12x</p>
                </div>
              )}

              {/* Returns */}
              <button 
                onClick={() => toggleSection('returns')}
                className="w-full py-4 flex items-center justify-between text-left border-b border-border"
              >
                <div className="flex items-center gap-2">
                  <RotateCcw size={16} className="text-[#D19950]" />
                  <span className="text-xs font-medium uppercase tracking-wider">Trocas e Devoluções</span>
                </div>
                {expandedSections.returns ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {expandedSections.returns && (
                <div className="py-4 text-sm text-muted-foreground border-b border-border">
                  <p>Você tem até 30 dias para solicitar a troca ou devolução do produto.</p>
                  <p className="mt-2">Produto deve estar lacrado e com embalagem original.</p>
                </div>
              )}
            </div>

            {/* Reviews */}
            <div className="mt-6">
              <ProductReviews productId={product.id} />
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <ProductGrid products={relatedProducts} title="Talvez você goste" />
          )}

          <Footer />
        </main>

        {/* Size Selection Drawer */}
        <Drawer open={isSizeDrawerOpen} onOpenChange={setIsSizeDrawerOpen}>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Selecione o tamanho</DrawerTitle>
            </DrawerHeader>
            <div className="p-4">
              <div className="flex gap-2 flex-wrap justify-center">
                {availableSizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => {
                      setSelectedSize(size);
                      setIsSizeDrawerOpen(false);
                    }}
                    className={`w-14 h-14 rounded-full border text-sm font-medium transition-colors ${
                      selectedSize === size
                        ? 'bg-foreground text-background border-foreground'
                        : 'border-border hover:border-foreground'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </DrawerContent>
        </Drawer>

        {/* Size Guide Drawer */}
        <Drawer open={isSizeGuideOpen} onOpenChange={setIsSizeGuideOpen}>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Guia de Tamanhos</DrawerTitle>
            </DrawerHeader>
            <div className="p-4 text-sm text-muted-foreground">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="py-2 text-left font-medium">Tamanho</th>
                    <th className="py-2 text-center font-medium">Busto (cm)</th>
                    <th className="py-2 text-center font-medium">Cintura (cm)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b"><td className="py-2">PP</td><td className="py-2 text-center">82-86</td><td className="py-2 text-center">62-66</td></tr>
                  <tr className="border-b"><td className="py-2">P</td><td className="py-2 text-center">86-90</td><td className="py-2 text-center">66-70</td></tr>
                  <tr className="border-b"><td className="py-2">M</td><td className="py-2 text-center">90-94</td><td className="py-2 text-center">70-74</td></tr>
                  <tr className="border-b"><td className="py-2">G</td><td className="py-2 text-center">94-98</td><td className="py-2 text-center">74-78</td></tr>
                  <tr><td className="py-2">GG</td><td className="py-2 text-center">98-102</td><td className="py-2 text-center">78-82</td></tr>
                </tbody>
              </table>
            </div>
          </DrawerContent>
        </Drawer>

        {/* Sticky Bottom Button */}
        {showStickyButton && (
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t border-border z-40">
            <button 
              onClick={handleAddToCart}
              className="w-full py-3 bg-[#D19950] text-white text-[17px] font-bold uppercase tracking-[0.15em] hover:opacity-90 transition-opacity rounded-xl"
            >
              COMPRAR AGORA
            </button>
          </div>
        )}
      </div>
    );
  }

  // Desktop layout
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          {/* Sold Badge + Reviews Rating */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="text-foreground font-medium">Novo</span>
              <span>|</span>
              <span>{Math.floor(1500 + (product.id.charCodeAt(0) * 17) % 800)} Vendidos</span>
            </div>
            
            {/* Reviews Rating */}
            <button
              onClick={() => {
                const reviewsSection = document.getElementById('product-reviews');
                if (reviewsSection) {
                  reviewsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
            >
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <svg
                    key={star}
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="#facc15"
                    className="w-4 h-4"
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                ))}
              </div>
              <span className="text-xs text-muted-foreground">
                350 avaliações
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12" ref={productRef}>
            {/* Gallery */}
            <ProductImageGallery 
              images={product.images} 
              productName={product.name}
              discount={product.discount}
            />

            {/* Product Info */}
            <div className="max-w-md">
              {/* Title */}
              <h1 className="text-[22px] font-medium text-foreground leading-snug mb-8">
                {product.name}
              </h1>

              {/* Price - Layout com label "Preço:" */}
              <div className="flex items-center gap-5 mb-12">
                {/* Label à esquerda */}
                <span className="text-base text-muted-foreground">Preço:</span>
                
                {/* Bloco de preços à direita */}
                <div className="flex-1">
                  {/* Preço Original com "DE" */}
                  {product.originalPrice > product.price && (
                    <div className="mb-0.5">
                      <span className="text-sm text-muted-foreground">DE </span>
                      <span className="text-sm text-muted-foreground line-through">
                        {formatPrice(product.originalPrice)}
                      </span>
                    </div>
                  )}
                  
                  {/* Preço Atual + Badge de Desconto - mesma linha */}
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[28px] font-bold text-foreground leading-none">
                      {formatPrice(product.price)}
                    </span>
                    {product.discount > 0 && (
                      <span className="inline-flex items-center gap-0.5 bg-[#D4A855] text-white text-sm font-semibold px-2 py-0.5 rounded">
                        <ArrowDown size={14} strokeWidth={2.5} />
                        {product.discount}%
                      </span>
                    )}
                  </div>
                  
                  {/* Parcelamento */}
                  <p className="text-[15px] text-foreground mb-2">
                    Em até 12x de{" "}
                    <span className="font-bold text-[#D4A855]">
                      {formatPrice(product.price / 12)}
                    </span>
                  </p>
                  
                  {/* Badge de Economia */}
                  {product.originalPrice > product.price && (
                    <div className="mb-2">
                      <span className="inline-block bg-[#D4A855] text-white text-sm font-bold px-3 py-1.5 rounded-full">
                        {formatPrice(product.originalPrice - product.price)} de desconto
                      </span>
                    </div>
                  )}
                  
                  {/* Badge PIX */}
                  <div className="inline-flex items-center gap-1.5 bg-[#0086ff]/10 text-[#0086ff] px-3 py-1.5 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="#0086ff" className="w-4 h-4">
                      <path d="M242.4 292.5C247.8 287.1 257.1 287.1 262.5 292.5L339.5 369.5C353.7 383.7 372.6 391.5 392.6 391.5H407.7L310.6 488.6C280.3 518.1 231.1 518.1 200.8 488.6L103.3 391.2H112.6C132.6 391.2 151.5 383.4 165.7 369.2L242.4 292.5zM262.5 218.9C256.1 224.4 247.9 224.5 242.4 218.9L165.7 142.2C151.5 127.1 132.6 120.2 112.6 120.2H103.3L200.7 22.76C231.1-7.586 280.3-7.586 310.6 22.76L407.8 119.9H392.6C372.6 119.9 353.7 127.7 339.5 141.9L262.5 218.9zM112.6 142.7C126.4 142.7 139.1 148.3 149.7 158.1L226.4 234.8C233.6 241.1 243 245.6 252.5 245.6C261.9 245.6 271.3 241.1 278.5 234.8L355.5 157.8C365.3 148.1 378.8 142.5 392.6 142.5H430.3L488.6 200.8C518.9 231.1 518.9 280.3 488.6 310.6L430.3 368.9H392.6C378.8 368.9 365.3 363.3 355.5 353.5L278.5 276.5C264.6 262.6 240.3 262.6 226.4 276.6L149.7 353.2C139.1 363 126.4 368.6 112.6 368.6H80.78L22.76 310.6C-7.586 280.3-7.586 231.1 22.76 200.8L80.78 142.7H112.6z"/>
                    </svg>
                    <span className="text-sm">
                      Até <span className="font-bold">10% OFF</span> no PIX
                    </span>
                  </div>
                </div>
              </div>

              {/* Add to Cart Button */}
              <button 
                ref={mainButtonRef}
                onClick={handleAddToCart} 
                className="w-full py-3.5 mb-5 bg-[#D19950] text-white text-[17px] font-bold uppercase tracking-[0.15em] hover:opacity-90 transition-opacity rounded-xl"
              >
                COMPRAR AGORA
              </button>

              {/* Seção de Bandeiras de Pagamento */}
              <div className="mb-6">
                {/* Parte Superior - Ícone + Texto */}
                <div className="flex items-center justify-center gap-3 mb-3">
                  <svg viewBox="0 0 488.636 488.636" className="w-10 h-10 flex-shrink-0">
                    <path fill="#d19950" d="M384.936,125.936c7.1,0,9.1-9.6,2.7-12.5l-249.9-110.8c-15.2-6.8-33.1,0-39.9,15.3l-87.5,196.2 c-6.8,15.2,0,33.1,15.3,39.9l50.4,21.8c6.3,2.8,13.5-1.8,13.5-8.7v-83.3c0-31.9,25.9-57.8,57.8-57.8h237.6V125.936z"/>
                    <path fill="#404040" d="M450.336,153.136h-303.1c-16.9,0-30.6,13.7-30.6,30.6v214.1c0,16.9,13.7,30.6,30.6,30.6h40.7c-1-6-1.5-12.1-1.5-18.3 c0-7,0.7-13.8,1.9-20.5h-32.8v-102.5h286.6v102.4h-32.9c1.2,6.7,1.9,13.5,1.9,20.5c0,6.2-0.5,12.3-1.5,18.3h40.7 c16.9,0,30.6-13.7,30.6-30.6v-214C480.936,166.836,467.236,153.136,450.336,153.136z M442.136,224.036h-286.6v-32.1h286.6V224.036z"/>
                    <path fill="#d19950" d="M298.836,331.436c-43.4,0-78.6,35.2-78.6,78.6s35.2,78.6,78.6,78.6s78.6-35.2,78.6-78.6S342.236,331.436,298.836,331.436z M321.436,441.036c-3.4,4.2-7.9,7-13.1,8.4c-2.3,0.6-3.3,1.8-3.2,4.2c0.1,2.3,0,4.6,0,7c0,2.1-1.1,3.2-3.1,3.2 c-2.5,0.1-5,0.1-7.5,0c-2.2,0-3.2-1.3-3.2-3.4c0-1.7,0-3.4,0-5.1c0-3.7-0.2-3.9-3.8-4.5c-4.6-0.7-9.1-1.8-13.3-3.8 c-3.3-1.6-3.7-2.4-2.7-5.9c0.7-2.6,1.4-5.2,2.2-7.7c0.9-3,1.7-3.3,4.5-1.9c4.7,2.4,9.6,3.8,14.8,4.4c3.3,0.4,6.6,0.1,9.7-1.3 c5.8-2.5,6.7-9.2,1.8-13.2c-1.7-1.4-3.5-2.4-5.5-3.2c-5.1-2.2-10.4-3.9-15.1-6.8c-7.8-4.6-12.7-11-12.1-20.5 c0.6-10.7,6.7-17.3,16.5-20.9c4-1.5,4.1-1.4,4.1-5.6c0-1.4,0-2.9,0-4.3c0.1-3.2,0.6-3.7,3.8-3.8c1,0,2,0,2.9,0 c6.8,0,6.8,0,6.8,6.8c0,4.8,0,4.8,4.8,5.5c3.6,0.6,7.1,1.6,10.5,3.1c1.9,0.8,2.6,2.1,2,4.1c-0.8,2.9-1.6,5.9-2.6,8.7 c-0.9,2.7-1.8,3.1-4.4,1.9c-5.3-2.6-10.8-3.6-16.6-3.3c-1.5,0.1-3,0.3-4.4,0.9c-5,2.2-5.9,7.8-1.6,11.2c2.2,1.7,4.6,3,7.2,4.1 c4.5,1.8,8.9,3.6,13.2,6C327.236,412.636,330.936,429.536,321.436,441.036z"/>
                  </svg>
                  <p className="text-sm leading-tight">
                    Parcele suas compras<br/>
                    <span className="font-bold text-[#d19950]">nas melhores bandeiras</span>
                  </p>
                </div>
                
                {/* Parte Inferior - Ícones das Bandeiras */}
                <div className="flex items-center justify-center gap-2">
                  <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/amex.svg?v=4820021115096198109" alt="Amex" className="h-6" />
                  <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/boleto.svg?v=14312488300961080651" alt="Boleto" className="h-6" />
                  <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/mastercard.svg?v=5325054530245235231" alt="Mastercard" className="h-6" />
                  <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/visa.svg?v=4363052815883027950" alt="Visa" className="h-6" />
                  <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/elo.svg?v=16013123390887651456" alt="Elo" className="h-6" />
                  <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/icon-pix.png?v=7952458606773305251" alt="PIX" className="h-6" />
                </div>
              </div>

              {/* Accordions */}
              <div className="border-t border-border mt-6">
                {/* Description */}
                <button 
                  onClick={() => toggleSection('description')}
                  className="w-full py-4 flex items-center justify-between text-left border-b border-border"
                >
                  <span className="text-xs font-medium uppercase tracking-wider">Descrição</span>
                  {expandedSections.description ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {expandedSections.description && (
                  <div className="py-4 border-b border-border">
                    <HtmlDescription html={product.description} />
                  </div>
                )}

                {/* Shipping */}
                <button 
                  onClick={() => toggleSection('shipping')}
                  className="w-full py-4 flex items-center justify-between text-left border-b border-border"
                >
                  <div className="flex items-center gap-2">
                    <Truck size={16} className="text-[#D19950]" />
                    <span className="text-xs font-medium uppercase tracking-wider">Frete Grátis</span>
                  </div>
                  {expandedSections.shipping ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {expandedSections.shipping && (
                  <div className="py-4 text-sm text-muted-foreground border-b border-border">
                    <p>Enviamos para todo o Brasil com frete grátis!</p>
                    <p className="mt-2">Prazo de entrega: 3 a 10 dias úteis após confirmação do pagamento.</p>
                  </div>
                )}

                {/* Payment */}
                <button 
                  onClick={() => toggleSection('payment')}
                  className="w-full py-4 flex items-center justify-between text-left border-b border-border"
                >
                  <div className="flex items-center gap-2">
                    <CreditCard size={16} className="text-[#D19950]" />
                    <span className="text-xs font-medium uppercase tracking-wider">Formas de Pagamento</span>
                  </div>
                  {expandedSections.payment ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {expandedSections.payment && (
                  <div className="py-4 text-sm text-muted-foreground border-b border-border">
                    <p>• Pix com 10% de desconto</p>
                    <p>• Cartão de crédito em até 12x</p>
                  </div>
                )}

                {/* Returns */}
                <button 
                  onClick={() => toggleSection('returns')}
                  className="w-full py-4 flex items-center justify-between text-left border-b border-border"
                >
                  <div className="flex items-center gap-2">
                    <RotateCcw size={16} className="text-[#D19950]" />
                    <span className="text-xs font-medium uppercase tracking-wider">Trocas e Devoluções</span>
                  </div>
                  {expandedSections.returns ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {expandedSections.returns && (
                  <div className="py-4 text-sm text-muted-foreground border-b border-border">
                    <p>Você tem até 30 dias para solicitar a troca ou devolução do produto.</p>
                    <p className="mt-2">Produto deve estar lacrado e com embalagem original.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Reviews */}
          <div className="mt-12">
            <ProductReviews productId={product.id} />
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <ProductGrid products={relatedProducts} title="Talvez você goste" />
        )}

        <Footer />
      </main>

      {/* Size Guide Drawer */}
      <Drawer open={isSizeGuideOpen} onOpenChange={setIsSizeGuideOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Guia de Tamanhos</DrawerTitle>
          </DrawerHeader>
          <div className="p-6 text-sm text-muted-foreground">
            <table className="w-full max-w-md mx-auto">
              <thead>
                <tr className="border-b">
                  <th className="py-2 text-left font-medium">Tamanho</th>
                  <th className="py-2 text-center font-medium">Busto (cm)</th>
                  <th className="py-2 text-center font-medium">Cintura (cm)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b"><td className="py-2">PP</td><td className="py-2 text-center">82-86</td><td className="py-2 text-center">62-66</td></tr>
                <tr className="border-b"><td className="py-2">P</td><td className="py-2 text-center">86-90</td><td className="py-2 text-center">66-70</td></tr>
                <tr className="border-b"><td className="py-2">M</td><td className="py-2 text-center">90-94</td><td className="py-2 text-center">70-74</td></tr>
                <tr className="border-b"><td className="py-2">G</td><td className="py-2 text-center">94-98</td><td className="py-2 text-center">74-78</td></tr>
                <tr><td className="py-2">GG</td><td className="py-2 text-center">98-102</td><td className="py-2 text-center">78-82</td></tr>
              </tbody>
            </table>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
};

export default ProductPage;
