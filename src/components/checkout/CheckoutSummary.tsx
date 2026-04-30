import { useState, useEffect } from "react";
import { Tag, ChevronDown, ChevronUp, Plus, Minus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/contexts/CartContext";
import { useCheckout } from "@/contexts/CheckoutContext";
import { formatCurrency } from "@/lib/validators";
import { cn } from "@/lib/utils";

interface CheckoutSummaryProps {
  className?: string;
  isMobile?: boolean;
}

export const CheckoutSummary = ({ className, isMobile = false }: CheckoutSummaryProps) => {
  const { items, totalPrice, updateQuantity, removeFromCart } = useCart();
  const { shippingCost, couponCode, couponDiscount, applyCoupon, removeCoupon, isSummaryCollapsed, paymentMethod } = useCheckout();
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  const PIX_DISCOUNT_PERCENT = 5;

  // Colapsar automaticamente quando isSummaryCollapsed mudar para true
  useEffect(() => {
    if (isSummaryCollapsed) {
      setIsExpanded(false);
    }
  }, [isSummaryCollapsed]);

  const handleApplyCoupon = () => {
    setCouponError("");
    if (!couponInput.trim()) {
      setCouponError("Digite um cupom");
      return;
    }
    const success = applyCoupon(couponInput);
    if (!success) {
      setCouponError("Cupom inválido");
    } else {
      setCouponInput("");
    }
  };

  const couponDiscountValue = (totalPrice * couponDiscount) / 100;
  const pixDiscountValue = paymentMethod === "pix" ? (totalPrice * PIX_DISCOUNT_PERCENT) / 100 : 0;
  const finalTotal = totalPrice + shippingCost - couponDiscountValue - pixDiscountValue;

  const summaryContent = (
    <>
      {/* Cupom */}
      <div className="mb-3">
        {couponCode ? (
          <div className="flex items-center justify-between bg-primary/10 p-1.5 rounded">
            <div className="flex items-center gap-1">
              <Tag className="w-2.5 h-2.5 text-primary" />
              <span className="text-[10px] font-medium text-primary">{couponCode}</span>
              <span className="text-[9px] text-muted-foreground">(-{couponDiscount}%)</span>
            </div>
            <button
              onClick={removeCoupon}
              className="text-[9px] text-destructive hover:underline"
            >
              Remover
            </button>
          </div>
        ) : (
          <div className="flex gap-1">
            <Input
              placeholder="CUPOM"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              className="flex-1 text-[10px] uppercase h-7 px-2"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleApplyCoupon}
              className="text-[10px] text-primary border-primary hover:bg-primary hover:text-primary-foreground h-7 px-2"
            >
              Aplicar
            </Button>
          </div>
        )}
        {couponError && (
          <p className="text-[9px] text-destructive mt-0.5">{couponError}</p>
        )}
      </div>

      {/* Itens do carrinho */}
      <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
        {items.map((item) => (
          <div key={`${item.product.id}-${item.size || 'no-size'}`} className="flex gap-2">
            <img
              src={item.product.image}
              alt={item.product.name}
              className="w-12 h-14 object-cover rounded bg-muted flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-medium text-foreground line-clamp-2 leading-tight">
                {item.product.name}
              </p>
              {item.size && (
                <p className="text-[9px] text-muted-foreground">
                  Tam: <span className="font-medium text-foreground">{item.size}</span>
                </p>
              )}
              <p className="text-[11px] font-semibold text-[#22c55e]">
                {formatCurrency(item.product.price * item.quantity)}
              </p>
              
              {/* Quantity Controls */}
              <div className="flex items-center gap-1.5 mt-1">
                <div className="flex items-center border border-border rounded overflow-hidden">
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.size)}
                    className="w-5 h-5 flex items-center justify-center hover:bg-muted transition-colors"
                  >
                    <Minus className="w-2.5 h-2.5" />
                  </button>
                  <span className="w-5 h-5 flex items-center justify-center text-[10px] font-medium">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.size)}
                    className="w-5 h-5 flex items-center justify-center hover:bg-muted transition-colors"
                  >
                    <Plus className="w-2.5 h-2.5" />
                  </button>
                </div>
                <button
                  onClick={() => removeFromCart(item.product.id, item.size)}
                  className="w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-2.5 h-2.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Separador */}
      <div className="border-t border-border my-2" />

      {/* Valores */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px]">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="text-foreground">{formatCurrency(totalPrice)}</span>
        </div>


        {couponDiscountValue > 0 && (
          <div className="flex justify-between text-[11px] bg-primary/10 -mx-1.5 px-1.5 py-1 rounded">
            <div className="flex items-center gap-1">
              <Tag className="w-2.5 h-2.5 text-primary" />
              <span className="text-primary font-medium">Cupom {couponCode}</span>
            </div>
            <span className="text-primary font-medium">-{formatCurrency(couponDiscountValue)}</span>
          </div>
        )}

        {pixDiscountValue > 0 && (
          <div className="flex justify-between text-[11px]">
            <span className="text-muted-foreground">Desconto Pix ({PIX_DISCOUNT_PERCENT}%)</span>
            <span className="text-primary">-{formatCurrency(pixDiscountValue)}</span>
          </div>
        )}

        {/* Separador */}
        <div className="border-t border-border my-2" />

        {/* Total */}
        <div className="flex justify-between items-center">
          <span className="text-sm font-semibold text-foreground">Total</span>
          <span className="text-base font-bold text-[#22c55e]">
            {formatCurrency(finalTotal)}
          </span>
        </div>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <div className={cn("bg-card rounded-lg border border-border shadow-sm", className)}>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between p-3"
        >
          <span className="text-sm font-semibold text-foreground">Resumo</span>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-[#22c55e]">{formatCurrency(finalTotal)}</span>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
        </button>
        {isExpanded && (
          <div className="px-3 pb-3">
            {summaryContent}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn("bg-card rounded-lg border border-border shadow-sm p-4", className)}>
      <h2 className="text-sm font-semibold text-foreground mb-3">Resumo</h2>
      {summaryContent}
    </div>
  );
};
