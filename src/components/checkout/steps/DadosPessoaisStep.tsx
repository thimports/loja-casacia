import { useState, useEffect } from "react";
import { ChevronRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCheckout } from "@/contexts/CheckoutContext";
import { useAbandonedCart } from "@/hooks/useAbandonedCart";
import { useCheckoutStepTracker } from "@/hooks/useCheckoutStepTracker";
import {
  validateCPF,
  validatePhone,
  validateEmail,
  formatCPF,
  formatPhone,
} from "@/lib/validators";
import { cn } from "@/lib/utils";

// Enhanced Floating Input with validation indicator
const FloatingInput = ({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  touched,
  type = "text",
  inputMode,
  maxLength,
  helperText,
  isValid,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  type?: string;
  inputMode?: "text" | "numeric" | "tel" | "email";
  maxLength?: number;
  helperText?: string;
  isValid?: boolean;
}) => (
  <div className="space-y-1">
    <div className="relative">
      <Input
        id={id}
        type={type}
        inputMode={inputMode}
        placeholder=" "
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        maxLength={maxLength}
        className={cn(
          "h-12 pt-4 pb-1.5 text-sm rounded-xl border bg-card peer transition-all px-3.5 pr-9 shadow-sm",
          touched && error
            ? "border-destructive focus-visible:border-destructive"
            : "border-muted-foreground/20 focus-visible:border-primary"
        )}
      />
      <label
        htmlFor={id}
        className={cn(
          "absolute left-3.5 transition-all duration-200 pointer-events-none text-sm",
          "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm",
          "peer-focus:top-1.5 peer-focus:-translate-y-0 peer-focus:text-[10px]",
          value ? "top-1.5 -translate-y-0 text-[10px]" : "",
          touched && error ? "text-destructive" : "text-muted-foreground"
        )}
      >
        {label}
      </label>
      {touched && !error && isValid && (
        <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
          <Check className="w-3.5 h-3.5 text-accent" />
        </div>
      )}
    </div>
    {touched && error && <p className="text-destructive text-[11px] pl-1">{error}</p>}
    {helperText && !error && <p className="text-muted-foreground text-[11px] pl-1">{helperText}</p>}
  </div>
);

export const DadosPessoaisStep = () => {
  const { customerData, setCustomerData, nextStep } = useCheckout();
  const { saveAbandonedCart } = useAbandonedCart();
  useCheckoutStepTracker("dados");

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const [formData, setFormData] = useState({
    email: customerData.email,
    fullName: `${customerData.firstName} ${customerData.lastName}`.trim(),
    cpf: customerData.cpf,
    phone: customerData.phone,
    wantsPromos: customerData.wantsPromos,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const validateField = (field: string, value: string): string | undefined => {
    switch (field) {
      case "email":
        if (!value.trim()) return "E-mail é obrigatório";
        if (!validateEmail(value)) return "Digite um e-mail válido";
        break;
      case "fullName":
        if (!value.trim()) return "Nome completo é obrigatório";
        if (value.trim().split(" ").length < 2) return "Digite nome e sobrenome";
        break;
      case "cpf":
        if (!value.trim()) return "CPF é obrigatório";
        if (!validateCPF(value)) return "CPF deve ter 11 dígitos válidos";
        break;
      case "phone":
        if (!value.trim()) return "Telefone é obrigatório";
        if (!validatePhone(value)) return "Digite um telefone válido com DDD";
        break;
    }
    return undefined;
  };

  const handleChange = (field: keyof typeof formData, value: string | boolean) => {
    let formattedValue = value;
    if (field === "cpf" && typeof value === "string") {
      formattedValue = formatCPF(value);
    } else if (field === "phone" && typeof value === "string") {
      formattedValue = formatPhone(value);
    }
    
    const newFormData = { ...formData, [field]: formattedValue };
    setFormData(newFormData);
    
    // Save abandoned cart
    if (field === "email" && typeof formattedValue === "string") {
      saveAbandonedCart({ ...customerData, ...newFormData, email: formattedValue }, undefined, "dados");
    }
    
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const error = validateField(field, formData[field as keyof typeof formData] as string);
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const isFormValid =
    validateEmail(formData.email) &&
    formData.fullName.trim().split(" ").length >= 2 &&
    validateCPF(formData.cpf) &&
    validatePhone(formData.phone);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const fields = ["email", "fullName", "cpf", "phone"];
    let isValid = true;
    const newErrors: Record<string, string> = {};

    fields.forEach((field) => {
      const error = validateField(field, formData[field as keyof typeof formData] as string);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    setTouched({ email: true, fullName: true, cpf: true, phone: true });

    if (isValid) {
      const nameParts = formData.fullName.trim().split(" ");
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(" ");
      
      setCustomerData({
        ...customerData,
        email: formData.email,
        firstName,
        lastName,
        cpf: formData.cpf,
        phone: formData.phone,
        wantsPromos: formData.wantsPromos,
      });
      nextStep();
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-4">
      {/* Header */}
      <div className="text-left space-y-0.5">
        <h1 className="text-sm font-semibold text-foreground">
          Dados pessoais
        </h1>
        <p className="text-[11px] text-muted-foreground">
          Pedimos apenas as informações essenciais para concluir sua compra com segurança.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Email - full width, most important */}
        <FloatingInput
          id="email"
          label="E-mail"
          type="email"
          inputMode="email"
          value={formData.email}
          onChange={(v) => handleChange("email", v)}
          onBlur={() => handleBlur("email")}
          error={errors.email}
          touched={touched.email}
          isValid={validateEmail(formData.email)}
          helperText="Para confirmação e rastreio"
        />

        {/* Nome completo - full width */}
        <FloatingInput
          id="fullName"
          label="Nome completo"
          value={formData.fullName}
          onChange={(v) => handleChange("fullName", v)}
          onBlur={() => handleBlur("fullName")}
          error={errors.fullName}
          touched={touched.fullName}
          isValid={formData.fullName.trim().split(" ").length >= 2}
        />

        {/* CPF - full width */}
        <FloatingInput
          id="cpf"
          label="CPF"
          inputMode="numeric"
          maxLength={14}
          value={formData.cpf}
          onChange={(v) => handleChange("cpf", v)}
          onBlur={() => handleBlur("cpf")}
          error={errors.cpf}
          touched={touched.cpf}
          isValid={validateCPF(formData.cpf)}
          helperText="Impressão da nota fiscal"
        />

        {/* Celular - full width */}
        <FloatingInput
          id="phone"
          label="Celular com DDD"
          type="tel"
          inputMode="numeric"
          maxLength={15}
          value={formData.phone}
          onChange={(v) => handleChange("phone", v)}
          onBlur={() => handleBlur("phone")}
          error={errors.phone}
          touched={touched.phone}
          isValid={validatePhone(formData.phone)}
        />

        {/* Submit button */}
        <Button
          type="submit"
          disabled={!isFormValid}
          className={cn(
            "w-full h-12 mt-2 font-semibold rounded-full text-sm flex items-center justify-center gap-1.5 transition-all",
            isFormValid 
              ? "bg-foreground hover:bg-foreground/90 text-background shadow-md" 
              : "bg-muted text-muted-foreground"
          )}
        >
          Continuar
          <ChevronRight className="w-4 h-4" />
        </Button>

        {/* Trust text */}
        <p className="text-[11px] text-muted-foreground text-center pt-1.5">
          Dados seguros e protegidos
        </p>
      </form>
    </div>
  );
};
