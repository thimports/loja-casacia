import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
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

interface FormErrors {
  email?: string;
  firstName?: string;
  lastName?: string;
  cpf?: string;
  phone?: string;
}

export const DadosStep = () => {
  const { customerData, setCustomerData, nextStep } = useCheckout();
  const { saveAbandonedCart } = useAbandonedCart();
  useCheckoutStepTracker('dados');
  
  const [formData, setFormData] = useState({
    email: customerData.email,
    firstName: customerData.firstName,
    lastName: customerData.lastName,
    cpf: customerData.cpf,
    phone: customerData.phone,
    wantsPromos: customerData.wantsPromos,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const handleChange = (field: keyof typeof formData, value: string | boolean) => {
    let formattedValue = value;

    if (field === "cpf" && typeof value === "string") {
      formattedValue = formatCPF(value);
    } else if (field === "phone" && typeof value === "string") {
      formattedValue = formatPhone(value);
    }

    const newFormData = { ...formData, [field]: formattedValue };
    setFormData(newFormData);

    // Save abandoned cart when user types
    if (field === "firstName" || field === "phone") {
      saveAbandonedCart({ 
        ...customerData, 
        firstName: newFormData.firstName,
        lastName: newFormData.lastName,
        phone: newFormData.phone,
      }, undefined, "dados");
    }

    // Clear error when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleBlur = (field: keyof FormErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field);
  };

  const validateField = (field: keyof FormErrors): boolean => {
    let error: string | undefined;

    switch (field) {
      case "email":
        if (!formData.email.trim()) {
          error = "*Campo obrigatório.";
        } else if (!validateEmail(formData.email)) {
          error = "E-mail inválido";
        }
        break;
      case "firstName":
        if (!formData.firstName.trim()) {
          error = "*Campo obrigatório.";
        }
        break;
      case "lastName":
        if (!formData.lastName.trim()) {
          error = "*Campo obrigatório.";
        }
        break;
      case "cpf":
        if (!formData.cpf.trim()) {
          error = "*Campo obrigatório.";
        } else if (!validateCPF(formData.cpf)) {
          error = "CPF inválido";
        }
        break;
      case "phone":
        if (!formData.phone.trim()) {
          error = "*Campo obrigatório.";
        } else if (!validatePhone(formData.phone)) {
          error = "Telefone inválido";
        }
        break;
    }

    setErrors((prev) => ({ ...prev, [field]: error }));
    return !error;
  };

  const validateForm = (): boolean => {
    const fields: (keyof FormErrors)[] = ["email", "firstName", "lastName", "cpf", "phone"];
    let isValid = true;

    fields.forEach((field) => {
      if (!validateField(field)) {
        isValid = false;
      }
    });

    setTouched({ email: true, firstName: true, lastName: true, cpf: true, phone: true });
    return isValid;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      setCustomerData({
        ...customerData,
        email: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        cpf: formData.cpf,
        phone: formData.phone,
        wantsPromos: formData.wantsPromos,
      });
      nextStep();
    }
  };

  const isFormValid =
    validateEmail(formData.email) &&
    formData.firstName.trim().length > 0 &&
    formData.lastName.trim().length > 0 &&
    validateCPF(formData.cpf) &&
    validatePhone(formData.phone);

  return (
    <div className="px-4 py-6 max-w-lg mx-auto lg:mx-0">
      {/* Title */}
      <h1 className="text-2xl sm:text-3xl font-light text-foreground mb-8">
        Dados pessoais
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Email (editable) */}
        <div className="space-y-1">
          <div className="relative">
            <Input
              id="email"
              type="email"
              placeholder=" "
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              onBlur={() => handleBlur("email")}
              className={cn(
                "h-14 px-4 pt-5 pb-2 rounded-full border-2 bg-card peer",
                touched.email && errors.email 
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
                formData.email ? "top-2 -translate-y-0 text-xs" : "",
                touched.email && errors.email ? "text-destructive" : "text-muted-foreground"
              )}
            >
              E-mail
            </label>
          </div>
          {touched.email && errors.email && (
            <p className="text-destructive text-xs">{errors.email}</p>
          )}
        </div>

        {/* First name and Last name row */}
        <div className="grid grid-cols-2 gap-3">
          {/* First name */}
          <div className="space-y-1">
            <div className="relative">
              <Input
                id="firstName"
                type="text"
                placeholder=" "
                value={formData.firstName}
                onChange={(e) => handleChange("firstName", e.target.value)}
                onBlur={() => handleBlur("firstName")}
                className={cn(
                  "h-14 px-4 pt-5 pb-2 rounded-full border-2 bg-card peer",
                  touched.firstName && errors.firstName 
                    ? "border-destructive focus-visible:ring-destructive" 
                    : "border-muted-foreground/30 focus-visible:border-primary"
                )}
              />
              <label 
                htmlFor="firstName"
                className={cn(
                  "absolute left-4 transition-all duration-200 pointer-events-none",
                  "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base",
                  "peer-focus:top-2 peer-focus:-translate-y-0 peer-focus:text-xs",
                  formData.firstName ? "top-2 -translate-y-0 text-xs" : "",
                  touched.firstName && errors.firstName ? "text-destructive" : "text-muted-foreground"
                )}
              >
                Primeiro nome
              </label>
            </div>
            {touched.firstName && errors.firstName && (
              <p className="text-destructive text-xs">{errors.firstName}</p>
            )}
          </div>

          {/* Last name */}
          <div className="space-y-1">
            <div className="relative">
              <Input
                id="lastName"
                type="text"
                placeholder=" "
                value={formData.lastName}
                onChange={(e) => handleChange("lastName", e.target.value)}
                onBlur={() => handleBlur("lastName")}
                className={cn(
                  "h-14 px-4 pt-5 pb-2 rounded-full border-2 bg-card peer",
                  touched.lastName && errors.lastName 
                    ? "border-destructive focus-visible:ring-destructive" 
                    : "border-muted-foreground/30 focus-visible:border-primary"
                )}
              />
              <label 
                htmlFor="lastName"
                className={cn(
                  "absolute left-4 transition-all duration-200 pointer-events-none",
                  "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base",
                  "peer-focus:top-2 peer-focus:-translate-y-0 peer-focus:text-xs",
                  formData.lastName ? "top-2 -translate-y-0 text-xs" : "",
                  touched.lastName && errors.lastName ? "text-destructive" : "text-muted-foreground"
                )}
              >
                Último nome
              </label>
            </div>
            {touched.lastName && errors.lastName && (
              <p className="text-destructive text-xs">{errors.lastName}</p>
            )}
          </div>
        </div>

        {/* CPF and Phone row */}
        <div className="grid grid-cols-2 gap-3">
          {/* CPF */}
          <div className="space-y-1">
            <div className="relative">
              <Input
                id="cpf"
                type="text"
                inputMode="numeric"
                placeholder=" "
                value={formData.cpf}
                onChange={(e) => handleChange("cpf", e.target.value)}
                onBlur={() => handleBlur("cpf")}
                maxLength={14}
                className={cn(
                  "h-14 px-4 pt-5 pb-2 rounded-full border-2 bg-card peer",
                  touched.cpf && errors.cpf 
                    ? "border-destructive focus-visible:ring-destructive" 
                    : "border-muted-foreground/30 focus-visible:border-primary"
                )}
              />
              <label 
                htmlFor="cpf"
                className={cn(
                  "absolute left-4 transition-all duration-200 pointer-events-none",
                  "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base",
                  "peer-focus:top-2 peer-focus:-translate-y-0 peer-focus:text-xs",
                  formData.cpf ? "top-2 -translate-y-0 text-xs" : "",
                  touched.cpf && errors.cpf ? "text-destructive" : "text-muted-foreground"
                )}
              >
                CPF
              </label>
            </div>
            {touched.cpf && errors.cpf && (
              <p className="text-destructive text-xs">{errors.cpf}</p>
            )}
          </div>

          {/* Phone */}
          <div className="space-y-1">
            <div className="relative">
              <Input
                id="phone"
                type="tel"
                inputMode="numeric"
                placeholder=" "
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                onBlur={() => handleBlur("phone")}
                maxLength={15}
                className={cn(
                  "h-14 px-4 pt-5 pb-2 rounded-full border-2 bg-card peer",
                  touched.phone && errors.phone 
                    ? "border-destructive focus-visible:ring-destructive" 
                    : "border-muted-foreground/30 focus-visible:border-primary"
                )}
              />
              <label 
                htmlFor="phone"
                className={cn(
                  "absolute left-4 transition-all duration-200 pointer-events-none",
                  "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base",
                  "peer-focus:top-2 peer-focus:-translate-y-0 peer-focus:text-xs",
                  formData.phone ? "top-2 -translate-y-0 text-xs" : "",
                  touched.phone && errors.phone ? "text-destructive" : "text-muted-foreground"
                )}
              >
                Telefone
              </label>
            </div>
            {touched.phone && errors.phone && (
              <p className="text-destructive text-xs">{errors.phone}</p>
            )}
          </div>
        </div>

        {/* Checkbox for promos */}
        <div className="flex items-center space-x-3 pt-2">
          <Checkbox
            id="wantsPromos"
            checked={formData.wantsPromos}
            onCheckedChange={(checked) => handleChange("wantsPromos", checked === true)}
            className="w-5 h-5 rounded border-2"
          />
          <label 
            htmlFor="wantsPromos" 
            className="text-sm text-foreground cursor-pointer"
          >
            Quero receber e-mails com promoções.
          </label>
        </div>

        {/* Submit button */}
        <Button
          type="submit"
          disabled={!isFormValid}
          className="w-full h-14 mt-4 bg-foreground hover:bg-foreground/90 text-background font-medium rounded-full text-base flex items-center justify-center gap-2"
        >
          Ir para a Entrega
          <ChevronRight className="w-5 h-5" />
        </Button>
      </form>
    </div>
  );
};
