import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Heart, Share2, Truck, RotateCcw, CreditCard, ChevronDown, ChevronUp, ArrowDown } from "lucide-react";
import { ProductUrgency } from "@/components/ProductUrgency";
import { useWishlist } from "@/contexts/WishlistContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  discount: number;
  description: string;
  category: string;
  items: string[];
  installments: {
    count: number;
    value: number;
  };
}

interface ProductInfoPanelProps {
  product: Product;
  selectedSize: string | null;
  setSelectedSize: (size: string | null) => void;
  onAddToCart: () => void;
  onSizeGuideOpen: () => void;
  trackSizeClick: (size: string) => void;
  isAddingToCart: boolean;
}

export const ProductInfoPanel = ({
  product,
  selectedSize,
  setSelectedSize,
  onAddToCart,
  onSizeGuideOpen,
  trackSizeClick,
  isAddingToCart,
}: ProductInfoPanelProps) => {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [openAccordion, setOpenAccordion] = useState<string | null>("descricao");
  const [sizeError, setSizeError] = useState(false);
  const [cep, setCep] = useState("");
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const sizesSectionRef = useRef<HTMLDivElement>(null);

  const isFavorite = isInWishlist(product.id);
  const isOneSize = product.category === 'acessorios';
  
  const sizes = product.category === 'chinelos' 
    ? ["34", "35", "36", "37", "38", "39", "40", "41", "42", "43"]
    : ["PP", "P", "M", "G", "GG"];

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: product.name,
        text: `Confira ${product.name} na Farm Rio`,
        url: window.location.href,
      });
    }
  };

  const toggleAccordion = (key: string) => {
    setOpenAccordion(openAccordion === key ? null : key);
  };

  const handleCepLookup = async () => {
    if (cep.length < 8) return;
    setIsLoadingCep(true);
    // Simulate CEP lookup
    setTimeout(() => {
      setIsLoadingCep(false);
    }, 1000);
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      vestidos: "vestidos",
      conjuntos: "conjuntos",
      chinelos: "calçados",
      acessorios: "acessórios",
    };
    return labels[category] || category;
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6 lg:p-8">
        {/* Breadcrumb */}
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/" className="text-xs text-muted-foreground hover:text-foreground">
                  home
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="text-muted-foreground/50" />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/colecao" className="text-xs text-muted-foreground hover:text-foreground">
                  moda feminina
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="text-muted-foreground/50" />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to={`/colecao?category=${product.category}`} className="text-xs text-muted-foreground hover:text-foreground">
                  {getCategoryLabel(product.category)}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="text-muted-foreground/50" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-xs text-foreground font-normal truncate max-w-[150px]">
                {product.name.toLowerCase()}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Brand & Name */}
        <div className="mb-4">
          <p className="text-[11px] text-muted-foreground uppercase tracking-[0.2em] mb-2">
            {product.brand}
          </p>
          <h1 className="text-xl font-medium text-foreground leading-snug mb-1">
            {product.name}
          </h1>
          <p className="text-xs text-muted-foreground">
            ref: {product.id}
          </p>
        </div>

        {/* Prices - Novo Layout */}
        <div className="mb-3">
          {/* Preço Original com "DE" */}
          {product.discount > 0 && (
            <div>
              <span className="text-xs text-muted-foreground relative -top-0.5">DE </span>
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.originalPrice)}
              </span>
            </div>
          )}
          
          {/* Preço Atual + Badge de Desconto */}
          <div className="flex items-center gap-2 mb-0">
            <span className="text-base font-bold text-foreground">
              {formatPrice(product.price)}
            </span>
            {product.discount > 0 && (
              <span className="inline-flex items-center gap-0.5 bg-[#D4A855] text-white text-[10px] font-semibold px-1 py-0.5 rounded">
                <ArrowDown size={8} strokeWidth={2.5} />
                {product.discount}%
              </span>
            )}
          </div>
          
          {/* Parcelamento */}
          <p className="text-[11px] text-foreground mb-0.5">
            Em até {product.installments.count}x de{" "}
            <span className="font-bold text-[#D4A855]">
              {formatPrice(product.installments.value)}
            </span>
          </p>
          
          {/* Badge de Economia */}
          {product.discount > 0 && (
            <div className="mb-0.5">
              <span className="inline-block bg-[#D4A855] text-white text-[10px] font-bold px-1 py-0.5 rounded-full">
                {formatPrice(product.originalPrice - product.price)} de desconto
              </span>
            </div>
          )}
          
          {/* Badge PIX */}
          <div className="inline-flex items-center gap-1 bg-[#0086ff]/10 text-[#0086ff] px-1 py-0.5 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="#0086ff" className="w-2.5 h-2.5">
              <path d="M242.4 292.5C247.8 287.1 257.1 287.1 262.5 292.5L339.5 369.5C353.7 383.7 372.6 391.5 392.6 391.5H407.7L310.6 488.6C280.3 518.1 231.1 518.1 200.8 488.6L103.3 391.2H112.6C132.6 391.2 151.5 383.4 165.7 369.2L242.4 292.5zM262.5 218.9C256.1 224.4 247.9 224.5 242.4 218.9L165.7 142.2C151.5 127.1 132.6 120.2 112.6 120.2H103.3L200.7 22.76C231.1-7.586 280.3-7.586 310.6 22.76L407.8 119.9H392.6C372.6 119.9 353.7 127.7 339.5 141.9L262.5 218.9zM112.6 142.7C126.4 142.7 139.1 148.3 149.7 158.1L226.4 234.8C233.6 241.1 243 245.6 252.5 245.6C261.9 245.6 271.3 241.1 278.5 234.8L355.5 157.8C365.3 148.1 378.8 142.5 392.6 142.5H430.3L488.6 200.8C518.9 231.1 518.9 280.3 488.6 310.6L430.3 368.9H392.6C378.8 368.9 365.3 363.3 355.5 353.5L278.5 276.5C264.6 262.6 240.3 262.6 226.4 276.6L149.7 353.2C139.1 363 126.4 368.6 112.6 368.6H80.78L22.76 310.6C-7.586 280.3-7.586 231.1 22.76 200.8L80.78 142.7H112.6z"/>
            </svg>
            <span className="text-xs">
              Até <span className="font-bold">10% OFF</span> no PIX
            </span>
          </div>
        </div>

        {/* Urgency */}
        <div className="mb-6">
          <ProductUrgency productId={product.id} productName={product.name} />
        </div>

        {/* Short Description */}
        <p className="text-sm text-muted-foreground leading-relaxed mb-6">
          {product.description.substring(0, 150)}...
        </p>

        {/* Size Selector */}
        {isOneSize ? (
          <div className="mb-6">
            <p className="text-sm text-muted-foreground">
              tamanho: <span className="font-medium text-foreground">Único</span>
            </p>
          </div>
        ) : (
          <div 
            ref={sizesSectionRef} 
            className={`mb-6 p-4 -mx-4 rounded-lg transition-all duration-300 ${
              sizeError ? 'bg-red-50 dark:bg-red-950/30' : ''
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <p className={`text-sm transition-colors ${sizeError ? 'text-red-500 font-medium' : 'text-muted-foreground'}`}>
                tamanho: <span className={`font-medium ${sizeError ? 'text-red-500' : 'text-foreground'}`}>
                  {selectedSize || (sizeError ? "selecione um tamanho!" : "selecione")}
                </span>
              </p>
              <button 
                onClick={onSizeGuideOpen}
                className="text-xs text-muted-foreground underline hover:text-foreground transition-colors"
              >
                ver medidas da peça
              </button>
            </div>
            <div className="flex gap-2 flex-wrap">
              {sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => {
                    trackSizeClick(size);
                    setSelectedSize(size);
                    setSizeError(false);
                  }}
                  className={`w-12 h-12 text-sm font-medium border rounded-full transition-all duration-200 ${
                    selectedSize === size
                      ? "border-foreground bg-foreground text-background"
                      : sizeError 
                        ? "border-red-300 dark:border-red-700 text-foreground hover:border-red-500"
                        : "border-border text-foreground hover:border-foreground"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            {sizeError && (
              <p className="text-xs text-red-500 mt-2">
                ⚠️ Por favor, selecione um tamanho para continuar
              </p>
            )}
          </div>
        )}

        {/* Add to Cart Button */}
        <button 
          onClick={onAddToCart}
          disabled={isAddingToCart}
          className="w-full py-2 mb-4 bg-foreground text-background text-sm font-semibold uppercase tracking-[0.1em] hover:opacity-90 transition-opacity rounded-full disabled:opacity-70"
        >
          {isAddingToCart ? "adicionando..." : "eu quero"}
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

        {/* Wishlist Button */}
        <button 
          onClick={() => toggleWishlist(product as any)}
          className="w-full py-3 mb-6 border border-border text-foreground text-sm font-medium flex items-center justify-center gap-2 hover:bg-muted/50 transition-colors rounded-full"
        >
          <Heart 
            size={18} 
            fill={isFavorite ? "#c41e3a" : "none"} 
            stroke={isFavorite ? "#c41e3a" : "currentColor"}
          />
          {isFavorite ? "remover dos favoritos" : "adicionar aos favoritos"}
        </button>

        {/* Share Button */}
        <button 
          onClick={handleShare}
          className="w-full py-3 mb-6 border border-border text-foreground text-sm font-medium flex items-center justify-center gap-2 hover:bg-muted/50 transition-colors rounded-full"
        >
          <Share2 size={18} />
          compartilhar
        </button>

        {/* Shipping Section */}
        <div className="mb-6 p-4 bg-muted/30 rounded-lg">
          <p className="text-sm font-medium mb-3">calcule o frete e prazo</p>
          <div className="flex gap-2 mb-2">
            <Input 
              type="text"
              placeholder="digite seu CEP"
              value={cep}
              onChange={(e) => setCep(e.target.value.replace(/\D/g, '').slice(0, 8))}
              className="flex-1 h-11 rounded-lg"
            />
            <Button 
              onClick={handleCepLookup}
              disabled={isLoadingCep || cep.length < 8}
              variant="outline"
              className="px-6 h-11 rounded-lg"
            >
              {isLoadingCep ? "..." : "consultar"}
            </Button>
          </div>
          <a 
            href="https://buscacepinter.correios.com.br/app/endereco/index.php" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground underline hover:text-foreground"
          >
            não sei meu CEP
          </a>
          
          <div className="mt-4 pt-4 border-t border-border space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Truck size={14} />
              <span>entrega expressa disponível</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="text-[#22c55e] font-medium">frete grátis</span>
              <span>para todo o brasil</span>
            </div>
          </div>
        </div>

        {/* Benefits */}
        <div className="flex flex-wrap gap-4 mb-6 py-4 border-y border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Truck size={16} strokeWidth={1.5} />
            <span>frete grátis</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <RotateCcw size={16} strokeWidth={1.5} />
            <span>troca grátis</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CreditCard size={16} strokeWidth={1.5} />
            <span>5x sem juros</span>
          </div>
        </div>

        {/* Accordions */}
        <div className="space-y-0">
          {/* Descrição */}
          <div className="border-b border-border">
            <button
              onClick={() => toggleAccordion("descricao")}
              className="w-full flex items-center justify-between py-4"
            >
              <span className="text-sm font-medium uppercase tracking-wider">descrição</span>
              {openAccordion === "descricao" ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
            {openAccordion === "descricao" && (
              <div className="pb-4 text-sm text-muted-foreground leading-relaxed">
                {product.description}
              </div>
            )}
          </div>

          {/* Composição */}
          {product.category !== "chinelos" && (
            <div className="border-b border-border">
              <button
                onClick={() => toggleAccordion("composicao")}
                className="w-full flex items-center justify-between py-4"
              >
                <span className="text-sm font-medium uppercase tracking-wider">composição</span>
                {openAccordion === "composicao" ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {openAccordion === "composicao" && (
                <div className="pb-4 text-sm text-muted-foreground leading-relaxed">
                  <p>100% Viscose</p>
                  <p className="mt-2">Forro: 100% Poliéster</p>
                </div>
              )}
            </div>
          )}

          {/* O que está incluso */}
          {product.items.length > 0 && (
            <div className="border-b border-border">
              <button
                onClick={() => toggleAccordion("incluso")}
                className="w-full flex items-center justify-between py-4"
              >
                <span className="text-sm font-medium uppercase tracking-wider">o que está incluso</span>
                {openAccordion === "incluso" ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {openAccordion === "incluso" && (
                <div className="pb-4 text-sm text-muted-foreground leading-relaxed">
                  <ul className="space-y-1">
                    {product.items.map((item, index) => (
                      <li key={index}>• {item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Cuidados */}
          <div className="border-b border-border">
            <button
              onClick={() => toggleAccordion("cuidados")}
              className="w-full flex items-center justify-between py-4"
            >
              <span className="text-sm font-medium uppercase tracking-wider">cuidados</span>
              {openAccordion === "cuidados" ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
            {openAccordion === "cuidados" && (
              <div className="pb-4 text-sm text-muted-foreground leading-relaxed">
                <p>• Lavar à mão ou na máquina no ciclo delicado</p>
                <p>• Não usar alvejante</p>
                <p>• Secar à sombra</p>
                <p>• Passar em temperatura baixa</p>
              </div>
            )}
          </div>

          {/* Troca e Devolução */}
          <div className="border-b border-border">
            <button
              onClick={() => toggleAccordion("troca")}
              className="w-full flex items-center justify-between py-4"
            >
              <span className="text-sm font-medium uppercase tracking-wider">troca e devolução</span>
              {openAccordion === "troca" ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
            {openAccordion === "troca" && (
              <div className="pb-4 text-sm text-muted-foreground leading-relaxed">
                <p>Você tem até 30 dias após o recebimento para realizar a troca ou devolução de sua compra.</p>
                <p className="mt-2">A primeira troca é grátis! Basta acessar sua conta e solicitar.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
