import { useState, useCallback, useEffect, useRef } from "react";
import { Clock, CreditCard, Check, Loader2, AlertCircle, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCheckout, PaymentMethod, SHIPPING_OPTIONS } from "@/contexts/CheckoutContext";
import { useCart } from "@/contexts/CartContext";
import { createOrder, preparePayment, sendToGateway, saveOrderLocally, CardData } from "@/services/PaymentService";
import { cn } from "@/lib/utils";
import { CreditCardForm } from "../CreditCardForm";
import { PixPaymentDisplay } from "../PixPaymentDisplay";
import { toast } from "sonner";
import { trackPurchase, generateEventId } from "@/lib/facebook-pixel";
import { trackServerPurchase } from "@/lib/facebook-conversions";
import { useAbandonedCart } from "@/hooks/useAbandonedCart";
import { useCheckoutStepTracker } from "@/hooks/useCheckoutStepTracker";
import { formatCurrency } from "@/lib/validators";

interface PagamentoStepProps {
  onComplete: (orderId: string) => void;
  onPixPaymentStart?: (pixCode: string, orderId: string) => void;
}

interface PixData {
  pixCode: string;
  orderId: string;
}

type PaymentTab = "pix" | "credit_card";

// Helper to get user-friendly error messages for card refusals
const getErrorMessage = (error: string): { title: string; message: string } => {
  const lowerError = error.toLowerCase();
  
  if (lowerError.includes("não autoriza") || lowerError.includes("recusad")) {
    return {
      title: "Cartão não autorizado",
      message: "O banco não autorizou esta transação. Verifique os dados ou tente outro cartão."
    };
  }
  if (lowerError.includes("saldo") || lowerError.includes("limite")) {
    return {
      title: "Saldo insuficiente", 
      message: "Seu cartão não possui limite disponível para esta compra."
    };
  }
  if (lowerError.includes("expirad") || lowerError.includes("vencid") || lowerError.includes("validade")) {
    return {
      title: "Cartão vencido",
      message: "Este cartão está expirado. Use outro cartão válido."
    };
  }
  if (lowerError.includes("cvv") || lowerError.includes("código de segurança")) {
    return {
      title: "Código de segurança inválido",
      message: "O código de segurança (CVV) está incorreto. Verifique e tente novamente."
    };
  }
  if (lowerError.includes("número") && lowerError.includes("inválido")) {
    return {
      title: "Número do cartão inválido",
      message: "O número do cartão está incorreto. Verifique os dados e tente novamente."
    };
  }
  if (lowerError.includes("bloqueado")) {
    return {
      title: "Cartão bloqueado",
      message: "Este cartão está bloqueado. Entre em contato com seu banco ou use outro cartão."
    };
  }
  if (lowerError.includes("fraude") || lowerError.includes("antifraud")) {
    return {
      title: "Transação não permitida",
      message: "Esta transação foi bloqueada por segurança. Tente outro cartão."
    };
  }
  
  return {
    title: "Erro no pagamento",
    message: error
  };
};

// Countdown Timer Component
const CountdownTimer = () => {
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  if (timeLeft === 0) return null;

  return (
    <div className="flex items-center justify-center gap-1.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2">
      <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
      <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
        Reservado por{" "}
        <span className="font-bold tabular-nums">
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </span>
      </span>
    </div>
  );
};

export const PagamentoStep = ({ onComplete, onPixPaymentStart }: PagamentoStepProps) => {
  const {
    paymentMethod,
    setPaymentMethod,
    customerData,
    addressData,
    shippingOption,
    shippingCost,
    couponDiscount,
    setSummaryCollapsed,
  } = useCheckout();
  const { items, totalPrice, totalDiscount, clearCart, closeCart } = useCart();
  const { saveAbandonedCart } = useAbandonedCart();
  useCheckoutStepTracker('pagamento');
  
  const [activeTab, setActiveTab] = useState<PaymentTab>("pix");
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardData, setCardData] = useState<CardData | null>(null);
  const [isCardValid, setIsCardValid] = useState(false);
  const [pixData, setPixData] = useState<PixData | null>(null);
  const [showPixPayment, setShowPixPayment] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Track pagamento step on mount and scroll to top
  useEffect(() => {
    saveAbandonedCart(customerData, addressData, 'pagamento');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Sync activeTab with paymentMethod
  useEffect(() => {
    if (activeTab === "pix") {
      setPaymentMethod("pix");
    } else {
      setPaymentMethod("credit_card");
    }
  }, [activeTab, setPaymentMethod]);

  const handleCardDataChange = useCallback((data: CardData, isValid: boolean) => {
    setCardData(data);
    setIsCardValid(isValid);
  }, []);

  const PIX_DISCOUNT_PERCENT = activeTab === "pix" ? 5 : 0;
  const couponDiscountValue = (totalPrice * couponDiscount) / 100;
  const pixDiscountValue = activeTab === "pix" ? (totalPrice * PIX_DISCOUNT_PERCENT) / 100 : 0;
  const finalTotal = totalPrice + shippingCost - couponDiscountValue - pixDiscountValue;

  const handleFinalize = async () => {
    if (activeTab === "credit_card" && !isCardValid) {
      return;
    }

    setErrorMessage(null);
    setIsProcessing(true);

    try {
      const totals = {
        subtotal: totalPrice,
        shipping: shippingCost,
        discount: totalDiscount,
        couponDiscount: couponDiscountValue,
        total: finalTotal,
      };

      const order = createOrder(
        customerData,
        addressData,
        items,
        {
          option: shippingOption,
          cost: shippingCost,
          estimatedDays: SHIPPING_OPTIONS[shippingOption].estimatedDays,
        },
        paymentMethod,
        totals
      );

      const payload = preparePayment(order, activeTab === "credit_card" ? cardData || undefined : undefined);

      if (activeTab === "credit_card" && cardData) {
        payload.cardData = cardData;
      }

      const response = await sendToGateway(payload);

      if (response.success) {
        const eventId = generateEventId();
        
        trackPurchase({
          orderId: order.id,
          totalValue: finalTotal,
          productIds: items.map(item => item.product.id),
          totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
        }, eventId);
        
        trackServerPurchase(
          {
            orderId: order.id,
            totalValue: finalTotal,
            productIds: items.map(item => item.product.id),
            totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
          },
          eventId,
          {
            email: customerData.email,
            phone: customerData.phone,
            firstName: customerData.firstName,
            lastName: customerData.lastName,
            externalId: order.id,
            city: addressData.city,
            state: addressData.state,
            zipCode: addressData.cep,
            country: 'br',
          }
        );

        if (activeTab === "pix" && response.pixCode) {
          closeCart();
          setSummaryCollapsed(true);
          saveOrderLocally({
            ...order,
            status: "pending",
          });
          
          // Call parent to show fullscreen PIX
          if (onPixPaymentStart) {
            onPixPaymentStart(response.pixCode, order.id);
          } else {
            // Fallback to local display
            setPixData({
              pixCode: response.pixCode,
              orderId: order.id,
            });
            setShowPixPayment(true);
          }
        } else {
          saveOrderLocally({
            ...order,
            status: "paid",
          });
          clearCart();
          onComplete(order.id);
        }
      } else {
        const errorMsg = response.errorMessage || "Erro ao processar pagamento";
        setErrorMessage(errorMsg);
        toast.error("Erro no pagamento", { description: errorMsg });
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Erro ao processar pedido";
      setErrorMessage(errorMsg);
      toast.error("Erro no pagamento", { description: errorMsg });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePixConfirm = () => {
    if (pixData) {
      clearCart();
      onComplete(pixData.orderId);
    }
  };

  const canFinalize = activeTab === "pix" || (activeTab === "credit_card" && isCardValid);

  if (showPixPayment && pixData) {
    return (
      <PixPaymentDisplay
        pixCode={pixData.pixCode}
        orderId={pixData.orderId}
        onConfirmPayment={handlePixConfirm}
      />
    );
  }

  return (
    <div ref={containerRef} className="space-y-4">
      {/* Urgency Timer */}
      <CountdownTimer />

      {/* Payment Method Selection */}
      <div className="grid grid-cols-2 gap-2">
        {/* PIX Option */}
        <button
          type="button"
          onClick={() => setActiveTab("pix")}
          className={cn(
            "relative flex flex-col items-center p-3 rounded-xl border transition-all",
            activeTab === "pix"
              ? "border-accent bg-accent/5"
              : "border-muted-foreground/20 hover:border-muted-foreground/40"
          )}
        >
          {/* Recommended Badge */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2">
            <span className="bg-accent text-accent-foreground text-[8px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap">
              APROVAÇÃO IMEDIATA
            </span>
          </div>
          
          <span className="text-sm font-semibold text-foreground mt-1">PIX</span>
          <span className="text-[10px] text-accent font-bold">5% OFF</span>
          
          {/* Radio indicator */}
          <div className={cn(
            "absolute top-2 right-2 w-4 h-4 rounded-full border-2 flex items-center justify-center",
            activeTab === "pix" ? "border-accent bg-accent" : "border-muted-foreground/30"
          )}>
            {activeTab === "pix" && <Check className="w-2.5 h-2.5 text-accent-foreground" />}
          </div>
        </button>

        {/* Card Option */}
        <button
          type="button"
          onClick={() => setActiveTab("credit_card")}
          className={cn(
            "relative flex flex-col items-center p-3 rounded-xl border transition-all",
            activeTab === "credit_card"
              ? "border-accent bg-accent/5"
              : "border-muted-foreground/20 hover:border-muted-foreground/40"
          )}
        >
          <span className="text-sm font-semibold text-foreground">Cartão</span>
          <span className="text-[10px] text-muted-foreground">até 12x</span>
          
          {/* Radio indicator */}
          <div className={cn(
            "absolute top-2 right-2 w-4 h-4 rounded-full border-2 flex items-center justify-center",
            activeTab === "credit_card" ? "border-accent bg-accent" : "border-muted-foreground/30"
          )}>
            {activeTab === "credit_card" && <Check className="w-2.5 h-2.5 text-accent-foreground" />}
          </div>
        </button>
      </div>

      {/* PIX Content */}
      {activeTab === "pix" && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-foreground">A confirmação do seu pagamento é mais rápida</p>
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            Após clicar em "Finalizar compra" você terá 30 minutos para pagar com Pix usando QR Code ou código que será exibido. A confirmação é instantânea.
          </p>
        </div>
      )}

      {/* Credit Card Content */}
      {activeTab === "credit_card" && (
        <div className="space-y-4">
          <CreditCardForm 
            onCardDataChange={handleCardDataChange}
            totalAmount={finalTotal}
          />
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (() => {
        const { title, message } = getErrorMessage(errorMessage);
        return (
          <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-destructive text-xs">{title}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{message}</p>
            </div>
          </div>
        );
      })()}

      {/* Submit Button */}
      <Button
        type="button"
        onClick={handleFinalize}
        disabled={isProcessing || !canFinalize}
        className="w-full h-12 bg-foreground hover:bg-foreground/90 text-background font-semibold rounded-full text-sm flex items-center justify-center gap-2 shadow-md"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Processando...
          </>
        ) : (
          <>
            Finalizar compra
            <ChevronRight className="w-4 h-4" />
          </>
        )}
      </Button>

      {/* Trust text */}
      <p className="text-[10px] text-muted-foreground text-center pt-1">
        Compra 100% segura • Dados protegidos
      </p>
    </div>
  );
};
