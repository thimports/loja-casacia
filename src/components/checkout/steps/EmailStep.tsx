import { useState } from "react";
import { Mail, ChevronRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCheckout } from "@/contexts/CheckoutContext";
import { useAbandonedCart } from "@/hooks/useAbandonedCart";
import { useCheckoutStepTracker } from "@/hooks/useCheckoutStepTracker";
import { validateEmail } from "@/lib/validators";
import { cn } from "@/lib/utils";


export const EmailStep = () => {
  const { customerData, setCustomerData, nextStep } = useCheckout();
  const { saveAbandonedCart } = useAbandonedCart();
  useCheckoutStepTracker('email');
  
  const [email, setEmail] = useState(customerData.email);
  const [error, setError] = useState<string | undefined>();
  const [touched, setTouched] = useState(false);

  const handleChange = (value: string) => {
    setEmail(value);
    
    // Save abandoned cart when user types email
    saveAbandonedCart({ ...customerData, email: value }, undefined, "email");

    // Clear error when user starts typing
    if (error) {
      setError(undefined);
    }
  };

  const handleBlur = () => {
    setTouched(true);
    validateField();
  };

  const validateField = (): boolean => {
    if (!email.trim()) {
      setError("E-mail é obrigatório");
      return false;
    } else if (!validateEmail(email)) {
      setError("E-mail inválido");
      return false;
    }
    setError(undefined);
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateField()) {
      setCustomerData({ ...customerData, email });
      nextStep();
    }
  };

  const isFormValid = validateEmail(email);
  const hasError = touched && error;

  const securityItems = [
    "Identificar seu perfil",
    "Notificar sobre o andamento do seu pedido",
    "Gerenciar seu histórico de compras",
    "Acelerar o preenchimento de suas informações",
  ];

  return (
    <div className="flex flex-col items-center px-4">
      {/* Title */}
      <h1 className="text-xl sm:text-2xl font-light text-foreground text-center mb-8 leading-relaxed">
        Para finalizar a compra, informe<br />seu e-mail.
      </h1>

      {/* Form */}
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-6">
        {/* Email input with floating label */}
        <div className="relative">
          <Input
            id="email"
            type="email"
            placeholder=" "
            value={email}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleBlur}
            className={cn(
              "h-14 px-4 pt-4 pb-2 rounded-full border-2 bg-card peer",
              hasError 
                ? "border-destructive focus-visible:ring-destructive" 
                : "border-muted-foreground/30 focus-visible:border-primary"
            )}
          />
          <label 
            htmlFor="email"
            className={cn(
              "absolute left-4 transition-all duration-200 pointer-events-none",
              "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base",
              "peer-focus:top-2 peer-focus:-translate-y-0 peer-focus:text-xs",
              email ? "top-2 -translate-y-0 text-xs" : "",
              hasError ? "text-destructive" : "text-muted-foreground"
            )}
          >
            e-mail
          </label>
        </div>

        {hasError && (
          <p className="text-destructive text-sm -mt-4">{error}</p>
        )}

        {/* Submit button */}
        <Button
          type="submit"
          disabled={!isFormValid}
          className="w-full h-14 bg-foreground hover:bg-foreground/90 text-background font-medium rounded-full text-base flex items-center justify-center gap-2"
        >
          Continuar para a entrega
          <ChevronRight className="w-5 h-5" />
        </Button>
      </form>

      {/* Security info */}
      <div className="mt-12 w-full max-w-md">
        <h2 className="text-lg sm:text-xl font-semibold text-foreground text-center mb-6">
          Usamos seu e-mail de<br />forma segura para:
        </h2>
        
        <div className="space-y-4">
          {securityItems.map((item, index) => (
            <div key={index} className="flex items-start gap-3">
              <Check className="w-5 h-5 text-foreground shrink-0 mt-0.5" />
              <span className="text-foreground">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
