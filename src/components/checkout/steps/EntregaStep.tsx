import { useEffect } from "react";
import { Truck, Zap, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCheckout, SHIPPING_OPTIONS, ShippingOption } from "@/contexts/CheckoutContext";
import { formatCurrency } from "@/lib/validators";
import { cn } from "@/lib/utils";
import { useAbandonedCart } from "@/hooks/useAbandonedCart";
import { useCheckoutStepTracker } from "@/hooks/useCheckoutStepTracker";

const shippingOptions = [
  {
    id: "normal" as ShippingOption,
    icon: Truck,
    title: "Pac",
    days: "2 a 6 Dias",
    price: SHIPPING_OPTIONS.normal.cost,
    isFree: true,
  },
  {
    id: "express" as ShippingOption,
    icon: Zap,
    title: "Sedex",
    days: "1 a 3 Dias",
    price: SHIPPING_OPTIONS.express.cost,
    isFree: false,
  },
];

export const EntregaStep = () => {
  const { shippingOption, setShippingOption, nextStep, prevStep, addressData, customerData } = useCheckout();
  const { saveAbandonedCart } = useAbandonedCart();
  useCheckoutStepTracker('entrega');

  // Track entrega step on mount
  useEffect(() => {
    saveAbandonedCart(customerData, addressData, 'entrega');
  }, []);

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm p-5 sm:p-6">
      <h2 className="text-lg font-semibold text-foreground mb-1">Escolha a entrega</h2>
      <div className="text-sm text-muted-foreground mb-5">
        <p className="font-medium text-foreground">{addressData.recipient}</p>
        <p>{addressData.street}, {addressData.number} - {addressData.city}, {addressData.state}</p>
      </div>

      <div className="space-y-3">
        {shippingOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = shippingOption === option.id;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setShippingOption(option.id)}
              className={cn(
                "w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all",
                isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border bg-background hover:border-muted-foreground/30"
              )}
            >
              {/* Icon */}
              <div
                className={cn(
                  "w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 transition-colors",
                  isSelected 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-muted text-muted-foreground"
                )}
              >
                <Icon className="w-5 h-5" />
              </div>

              {/* Content */}
              <div className="flex-1 text-left min-w-0">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "font-medium",
                    isSelected ? "text-primary" : "text-foreground"
                  )}>
                    {option.title}
                  </span>
                  {option.isFree && (
                    <span className="text-[10px] font-bold uppercase tracking-wide bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                      Grátis
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{option.days}</p>
              </div>

              {/* Price / Check */}
              <div className="flex-shrink-0 text-right">
                {isSelected ? (
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-4 h-4 text-primary-foreground" />
                  </div>
                ) : (
                  <span className="text-sm font-medium text-muted-foreground">
                    {option.isFree ? "R$ 0" : formatCurrency(option.price)}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Botões */}
      <div className="flex gap-3 pt-6">
        <Button
          type="button"
          variant="outline"
          onClick={prevStep}
          className="w-12 h-12 p-0 flex-shrink-0"
        >
          ←
        </Button>
        <Button
          type="button"
          onClick={nextStep}
          className="flex-1 h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-full"
        >
          Continuar
        </Button>
      </div>
    </div>
  );
};