import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, ArrowLeft, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useCheckout } from "@/contexts/CheckoutContext";
import { CheckoutSummary } from "@/components/checkout/CheckoutSummary";
import { CheckoutFooter } from "@/components/checkout/CheckoutFooter";
import { CheckoutStepper } from "@/components/checkout/CheckoutStepper";
import { DadosPessoaisStep } from "@/components/checkout/steps/DadosPessoaisStep";
import { EnderecoFreteStep } from "@/components/checkout/steps/EnderecoFreteStep";
import { PagamentoFinalStep } from "@/components/checkout/steps/PagamentoFinalStep";
import { CheckoutSuccess } from "@/components/checkout/CheckoutSuccess";
import { PixPaymentDisplay } from "@/components/checkout/PixPaymentDisplay";
import amaleLogo from "@/assets/logo-casa-cia.png.jpeg";
import { trackInitiateCheckout, generateEventId } from "@/lib/facebook-pixel";
import { trackServerInitiateCheckout } from "@/lib/facebook-conversions";

interface PixPaymentData {
  pixCode: string;
  orderId: string;
}

const CheckoutContent = () => {
  const { items, totalItems, totalPrice, clearCart } = useCart();
  const { currentStep, prevStep } = useCheckout();
  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);
  const [pixPaymentData, setPixPaymentData] = useState<PixPaymentData | null>(null);
  const hasTrackedCheckout = useRef(false);

  // Meta Pixel - InitiateCheckout (only once when entering checkout with items)
  // IMPORTANT: This hook must be before any conditional returns
  useEffect(() => {
    if (items.length > 0 && !hasTrackedCheckout.current) {
      const eventId = generateEventId();

      trackInitiateCheckout({
        totalValue: totalPrice,
        totalItems: totalItems,
        productIds: items.map(item => item.product.id),
      }, eventId);

      trackServerInitiateCheckout({
        totalValue: totalPrice,
        totalItems: totalItems,
        productIds: items.map(item => item.product.id),
      }, eventId);

      hasTrackedCheckout.current = true;
    }
  }, [items, totalPrice, totalItems]);

  const handlePixPaymentStart = (pixCode: string, orderId: string) => {
    setPixPaymentData({ pixCode, orderId });
  };

  const handlePixConfirm = () => {
    if (pixPaymentData) {
      clearCart();
      setCompletedOrderId(pixPaymentData.orderId);
      setPixPaymentData(null);
    }
  };

  // If showing PIX payment, render fullscreen
  if (pixPaymentData) {
    return (
      <PixPaymentDisplay
        pixCode={pixPaymentData.pixCode}
        orderId={pixPaymentData.orderId}
        onConfirmPayment={handlePixConfirm}
      />
    );
  }

  // If order is completed, show success
  if (completedOrderId) {
    return (
      <div className="min-h-screen bg-muted/30">
        <header className="bg-card border-b border-border">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-center">
            <Link to="/">
              <img src={amaleLogo} alt="CASA & CIA" className="h-[59px] sm:h-[73px]" />
            </Link>
          </div>
        </header>
        <main className="py-8">
          <CheckoutSuccess orderId={completedOrderId} />
        </main>
        <CheckoutFooter />
      </div>
    );
  }

  // If cart is empty, show empty state
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-muted/30">
        <header className="bg-card border-b border-border">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-center">
            <Link to="/">
              <img src={amaleLogo} alt="CASA & CIA" className="h-[59px] sm:h-[73px]" />
            </Link>
          </div>
        </header>
        <main className="py-16">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
              <ShoppingBag className="w-10 h-10 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Seu carrinho está vazio
            </h1>
            <p className="text-muted-foreground mb-6">
              Adicione produtos ao carrinho para continuar com a compra.
            </p>
            <Link to="/colecao">
              <Button className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Voltar para produtos
              </Button>
            </Link>
          </div>
        </main>
        <CheckoutFooter />
      </div>
    );
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <DadosPessoaisStep />;
      case 2:
        return <EnderecoFreteStep />;
      case 3:
        return <PagamentoFinalStep onComplete={setCompletedOrderId} onPixPaymentStart={handlePixPaymentStart} />;
      default:
        return <DadosPessoaisStep />;
    }
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Back button */}
          {currentStep > 1 ? (
            <button
              onClick={prevStep}
              className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="text-xs">Voltar</span>
            </button>
          ) : (
            <Link to="/colecao" className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors">
              <ChevronLeft className="w-4 h-4" />
              <span className="text-xs">Loja</span>
            </Link>
          )}

          {/* Logo */}
          <Link to="/">
            <img src={amaleLogo} alt="CASA & CIA" className="h-[59px]" />
          </Link>

          {/* Spacer */}
          <div className="w-12" />
        </div>

        {/* Stepper */}
        <CheckoutStepper currentStep={currentStep} />
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 py-4">
        {/* Mobile Summary */}
        <div className="lg:hidden mb-4">
          <CheckoutSummary isMobile />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
          {/* Step Content */}
          <div className="order-2 lg:order-1">
            {renderStep()}
          </div>

          {/* Desktop Summary */}
          <div className="order-1 lg:order-2 hidden lg:block">
            <div className="sticky top-36">
              <CheckoutSummary />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <CheckoutFooter />
    </div>
  );
};

const Checkout = () => {
  return <CheckoutContent />;
};

export default Checkout;
