import { useState, useEffect, useRef } from "react";
import { ChevronRight, Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCheckout, SHIPPING_OPTIONS } from "@/contexts/CheckoutContext";
import { useAbandonedCart } from "@/hooks/useAbandonedCart";
import { useCheckoutStepTracker } from "@/hooks/useCheckoutStepTracker";
import {
  validateCEP,
  formatCEP,
  formatCurrency,
  fetchAddressByCEP,
  UF_LIST,
} from "@/lib/validators";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { format, addDays } from "date-fns";
import { ptBR } from "date-fns/locale";

// Enhanced Floating Input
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
  isValid,
  optional,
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
  isValid?: boolean;
  optional?: boolean;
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
          "h-14 px-4 pt-5 pb-2 pr-10 text-base rounded-xl border bg-card peer transition-all shadow-sm",
          touched && error
            ? "border-destructive"
            : "border-muted-foreground/20 focus-visible:border-primary"
        )}
      />
      <label
        htmlFor={id}
        className={cn(
          "absolute left-4 transition-all duration-200 pointer-events-none text-base",
          "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base",
          "peer-focus:top-2 peer-focus:-translate-y-0 peer-focus:text-xs",
          value ? "top-2 -translate-y-0 text-xs" : "",
          touched && error ? "text-destructive" : "text-muted-foreground"
        )}
      >
        {label} {optional && <span className="text-muted-foreground/60">(opcional)</span>}
      </label>
      {touched && !error && isValid && (
        <div className="absolute right-4 top-1/2 -translate-y-1/2">
          <Check className="w-4 h-4 text-accent" />
        </div>
      )}
    </div>
    {touched && error && <p className="text-destructive text-xs pl-1">{error}</p>}
  </div>
);

// Calculate estimated delivery date
const getDeliveryDate = (daysRange: string): string => {
  const match = daysRange.match(/(\d+)\s*a\s*(\d+)/);
  if (match) {
    const maxDays = parseInt(match[2]);
    const deliveryDate = addDays(new Date(), maxDays);
    return format(deliveryDate, "EEEE, d 'de' MMMM", { locale: ptBR });
  }
  return daysRange;
};

export const EnderecoFreteStep = () => {
  const {
    customerData,
    addressData,
    setAddressData,
    shippingOption,
    setShippingOption,
    nextStep,
  } = useCheckout();
  const { saveAbandonedCart } = useAbandonedCart();
  useCheckoutStepTracker("endereco");

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const fullName = `${customerData.firstName} ${customerData.lastName}`.trim();

  const [formData, setFormData] = useState({
    cep: addressData.cep,
    street: addressData.street,
    number: addressData.number,
    complement: addressData.complement,
    neighborhood: addressData.neighborhood,
    city: addressData.city,
    state: addressData.state,
    recipient: addressData.recipient || fullName,
    shippingMethod: shippingOption === "express" ? "express" : "normal" as "normal" | "express",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isLoadingCEP, setIsLoadingCEP] = useState(false);
  const [addressLoaded, setAddressLoaded] = useState(!!addressData.street);
  const [isGenericCep, setIsGenericCep] = useState(false); // CEP genérico (só cidade/estado)
  const [cepNotFound, setCepNotFound] = useState(false);

  const cepInputRef = useRef<HTMLInputElement>(null);

  // Verifica se precisa de campos manuais (CEP não encontrado ou genérico)
  const needsManualFields = cepNotFound || isGenericCep;

  const validateField = (field: string, value: string): string | undefined => {
    switch (field) {
      case "cep":
        if (!value.trim()) return "CEP é obrigatório";
        if (!validateCEP(value)) return "CEP deve ter 8 dígitos";
        break;
      case "number":
        if (!value.trim()) return "Número é obrigatório";
        break;
      case "recipient":
        if (!value.trim()) return "Destinatário é obrigatório";
        break;
      case "street":
        if (needsManualFields && !value.trim()) return "Rua é obrigatória";
        break;
      case "neighborhood":
        if (needsManualFields && !value.trim()) return "Bairro é obrigatório";
        break;
      case "city":
        if (needsManualFields && !value.trim()) return "Cidade é obrigatória";
        break;
      case "state":
        if (needsManualFields && !value.trim()) return "Estado é obrigatório";
        break;
    }
    return undefined;
  };

  const handleChange = (field: keyof typeof formData, value: string) => {
    let formattedValue = value;
    if (field === "cep") {
      formattedValue = formatCEP(value);
      if (formattedValue !== formData.cep) {
        setAddressLoaded(false);
        setCepNotFound(false);
        setIsGenericCep(false);
      }
    }
    setFormData((prev) => ({ ...prev, [field]: formattedValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const error = validateField(field, formData[field as keyof typeof formData] as string);
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  // Auto-fetch address when CEP is complete
  useEffect(() => {
    const cleanCEP = formData.cep.replace(/\D/g, "");
    if (cleanCEP.length === 8 && !addressLoaded && !cepNotFound && !isGenericCep) {
      setIsLoadingCEP(true);
      fetchAddressByCEP(cleanCEP).then((data) => {
        setIsLoadingCEP(false);
        if (data) {
          // Cenário 1: CEP com rua completa - preenche tudo automaticamente
          if (data.logradouro && data.logradouro.trim()) {
            setFormData((prev) => ({
              ...prev,
              street: data.logradouro || "",
              neighborhood: data.bairro || "",
              city: data.localidade || "",
              state: data.uf || "",
            }));
            setAddressLoaded(true);
            setCepNotFound(false);
            setIsGenericCep(false);
            setErrors((prev) => ({ ...prev, cep: undefined }));
          } 
          // Cenário 2: CEP genérico (só cidade/estado) - pré-preenche e abre campos manuais
          else if (data.localidade && data.uf) {
            setFormData((prev) => ({
              ...prev,
              street: "",
              neighborhood: data.bairro || "",
              city: data.localidade || "",
              state: data.uf || "",
            }));
            setAddressLoaded(false);
            setCepNotFound(false);
            setIsGenericCep(true);
            setErrors((prev) => ({ ...prev, cep: undefined }));
          }
          // CEP encontrado mas sem dados úteis
          else {
            setCepNotFound(true);
            setAddressLoaded(false);
            setIsGenericCep(false);
          }
        } else {
          // Cenário 3: CEP não encontrado (404) - abre campos manuais vazios
          setCepNotFound(true);
          setAddressLoaded(false);
          setIsGenericCep(false);
        }
      });
    }
  }, [formData.cep, addressLoaded, cepNotFound, isGenericCep]);

  const handleClearCep = () => {
    setFormData((prev) => ({ ...prev, cep: "", street: "", neighborhood: "", city: "", state: "" }));
    setAddressLoaded(false);
    setCepNotFound(false);
    setIsGenericCep(false);
    setTimeout(() => cepInputRef.current?.focus(), 100);
  };

  const isFormValid =
    validateCEP(formData.cep) &&
    (addressLoaded || (needsManualFields && formData.street.trim() && formData.neighborhood.trim() && formData.city.trim() && formData.state.trim())) &&
    formData.number.trim().length > 0 &&
    formData.recipient.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const fields = ["cep", "number", "recipient"];
    let isValid = true;
    const newErrors: Record<string, string> = {};

    fields.forEach((field) => {
      const error = validateField(field, formData[field as keyof typeof formData] as string);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });

    if (!addressLoaded && !cepNotFound && !isGenericCep) {
      newErrors.cep = "CEP não encontrado";
      isValid = false;
    }

    // Validate manual fields if CEP not found or generic
    if (needsManualFields) {
      if (!formData.street.trim()) {
        newErrors.street = "Rua é obrigatória";
        isValid = false;
      }
      if (!formData.neighborhood.trim()) {
        newErrors.neighborhood = "Bairro é obrigatório";
        isValid = false;
      }
      if (!formData.city.trim()) {
        newErrors.city = "Cidade é obrigatória";
        isValid = false;
      }
      if (!formData.state.trim()) {
        newErrors.state = "Estado é obrigatório";
        isValid = false;
      }
    }

    setErrors(newErrors);
    setTouched({ cep: true, number: true, recipient: true, street: true, neighborhood: true, city: true, state: true });

    if (isValid) {
      setShippingOption(formData.shippingMethod);

      setAddressData({
        recipient: formData.recipient,
        cep: formData.cep,
        street: formData.street,
        number: formData.number,
        complement: formData.complement,
        neighborhood: formData.neighborhood,
        city: formData.city,
        state: formData.state,
      });

      saveAbandonedCart(customerData, addressData, "endereco");
      nextStep();
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-5">
      {/* Header */}
      <div className="text-left space-y-1">
        <h1 className="text-base font-semibold text-foreground">
          Entrega
        </h1>
        <p className="text-xs text-muted-foreground">
          Para onde enviamos seu pedido?
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* CEP Input */}
        <div className="space-y-2">
          <div className="relative">
            <Input
              ref={cepInputRef}
              id="cep"
              type="text"
              inputMode="numeric"
              placeholder=" "
              value={formData.cep}
              onChange={(e) => handleChange("cep", e.target.value)}
              onBlur={() => handleBlur("cep")}
              maxLength={9}
              className={cn(
                "h-14 px-4 pr-10 pt-5 pb-2 text-base rounded-xl border bg-card peer transition-all shadow-sm",
                touched.cep && errors.cep
                  ? "border-destructive"
                  : "border-muted-foreground/20 focus-visible:border-primary"
              )}
            />
            <label
              htmlFor="cep"
              className={cn(
                "absolute left-4 transition-all duration-200 pointer-events-none text-base",
                "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base",
                "peer-focus:top-2 peer-focus:-translate-y-0 peer-focus:text-xs",
                formData.cep ? "top-2 -translate-y-0 text-xs" : "",
                touched.cep && errors.cep ? "text-destructive" : "text-muted-foreground"
              )}
            >
              CEP
            </label>
            {addressLoaded && !isLoadingCEP && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <Check className="w-4 h-4 text-accent" />
              </div>
            )}
          </div>
          {touched.cep && errors.cep && !cepNotFound && (
            <p className="text-destructive text-xs pl-1">{errors.cep}</p>
          )}
          {cepNotFound && (
            <p className="text-destructive text-xs pl-1">
              Ops! Não achamos o endereço. Preencha os campos abaixo pra continuar.
            </p>
          )}
          {isGenericCep && !cepNotFound && (
            <p className="text-amber-600 text-xs pl-1">
              CEP genérico. Complete os dados do endereço abaixo.
            </p>
          )}
          {!cepNotFound && !isGenericCep && (
            <a
              href="https://buscacepinter.correios.com.br/app/endereco/index.php"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-accent text-xs hover:underline"
            >
              Não sei meu CEP
              <ChevronRight className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Manual address fields when CEP not found or generic */}
        {needsManualFields && (
          <div className="space-y-4 animate-fade-in">
            <FloatingInput
              id="street"
              label="Rua / Avenida"
              value={formData.street}
              onChange={(v) => handleChange("street", v)}
              onBlur={() => handleBlur("street")}
              error={errors.street}
              touched={touched.street}
              isValid={formData.street.trim().length > 0}
            />
            
            <div className="grid grid-cols-2 gap-2">
              <FloatingInput
                id="number"
                label="Número"
                inputMode="numeric"
                value={formData.number}
                onChange={(v) => handleChange("number", v)}
                onBlur={() => handleBlur("number")}
                error={errors.number}
                touched={touched.number}
                isValid={formData.number.trim().length > 0}
              />
              <FloatingInput
                id="complement"
                label="Complemento"
                value={formData.complement}
                onChange={(v) => handleChange("complement", v)}
                onBlur={() => {}}
                optional
                isValid={true}
              />
            </div>

            <FloatingInput
              id="neighborhood"
              label="Bairro"
              value={formData.neighborhood}
              onChange={(v) => handleChange("neighborhood", v)}
              onBlur={() => handleBlur("neighborhood")}
              error={errors.neighborhood}
              touched={touched.neighborhood}
              isValid={formData.neighborhood.trim().length > 0}
            />

            <div className="grid grid-cols-2 gap-2">
              <FloatingInput
                id="city"
                label="Cidade"
                value={formData.city}
                onChange={(v) => handleChange("city", v)}
                onBlur={() => handleBlur("city")}
                error={errors.city}
                touched={touched.city}
                isValid={formData.city.trim().length > 0}
              />
              <div className="space-y-1">
                <Select
                  value={formData.state}
                  onValueChange={(v) => handleChange("state", v)}
                >
                  <SelectTrigger
                    className={cn(
                      "h-14 px-4 text-base rounded-xl border bg-card shadow-sm",
                      touched.state && errors.state
                        ? "border-destructive"
                        : "border-muted-foreground/20 focus:border-primary"
                    )}
                  >
                    <SelectValue placeholder="Estado" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border border-muted-foreground/20 z-50">
                    {UF_LIST.map((uf) => (
                      <SelectItem key={uf} value={uf}>
                        {uf}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {touched.state && errors.state && (
                  <p className="text-destructive text-xs pl-1">{errors.state}</p>
                )}
              </div>
            </div>

            {/* Recipient */}
            <FloatingInput
              id="recipient"
              label="Quem vai receber?"
              value={formData.recipient}
              onChange={(v) => handleChange("recipient", v)}
              onBlur={() => handleBlur("recipient")}
              error={errors.recipient}
              touched={touched.recipient}
              isValid={formData.recipient.trim().length > 0}
            />

            {/* Shipping Options */}
            <div className="space-y-3">
              <h3 className="text-base font-medium text-foreground">
                Escolha a entrega
              </h3>

              {/* Normal/PAC Option */}
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, shippingMethod: "normal" }))}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left",
                  formData.shippingMethod === "normal"
                    ? "border-accent bg-accent/5"
                    : "border-muted-foreground/20 hover:border-muted-foreground/40"
                )}
              >
                <div>
                  <p className="text-base font-medium text-foreground">PAC</p>
                  <p className="text-xs text-muted-foreground">{SHIPPING_OPTIONS.normal.estimatedDays}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={cn(
                    "text-base font-bold",
                    SHIPPING_OPTIONS.normal.cost === 0 ? "text-accent" : "text-foreground"
                  )}>
                    {SHIPPING_OPTIONS.normal.cost === 0 ? "Grátis" : formatCurrency(SHIPPING_OPTIONS.normal.cost)}
                  </span>
                  <div className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                    formData.shippingMethod === "normal" ? "border-accent bg-accent" : "border-muted-foreground/40"
                  )}>
                    {formData.shippingMethod === "normal" && (
                      <Check className="w-3 h-3 text-accent-foreground" />
                    )}
                  </div>
                </div>
              </button>

              {/* Express/SEDEX Option */}
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, shippingMethod: "express" }))}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left",
                  formData.shippingMethod === "express"
                    ? "border-accent bg-accent/5"
                    : "border-muted-foreground/20 hover:border-muted-foreground/40"
                )}
              >
                <div>
                  <p className="text-base font-medium text-foreground">SEDEX</p>
                  <p className="text-xs text-muted-foreground">{SHIPPING_OPTIONS.express.estimatedDays}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-base font-bold text-foreground">
                    {formatCurrency(SHIPPING_OPTIONS.express.cost)}
                  </span>
                  <div className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                    formData.shippingMethod === "express" ? "border-accent bg-accent" : "border-muted-foreground/40"
                  )}>
                    {formData.shippingMethod === "express" && (
                      <Check className="w-3 h-3 text-accent-foreground" />
                    )}
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}

        {addressLoaded && (
          <div className="space-y-5 animate-fade-in">
            {/* Address found confirmation */}
            <div className="bg-accent/10 border border-accent/30 rounded-xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-base font-medium text-foreground">{formData.street}</p>
                  <p className="text-sm text-muted-foreground">
                    {formData.neighborhood}, {formData.city} - {formData.state}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClearCep}
                  className="text-accent text-sm hover:underline flex-shrink-0"
                >
                  Alterar
                </button>
              </div>
            </div>

            {/* Number and Complement */}
            <div className="grid grid-cols-2 gap-3">
              <FloatingInput
                id="number"
                label="Número"
                inputMode="numeric"
                value={formData.number}
                onChange={(v) => handleChange("number", v)}
                onBlur={() => handleBlur("number")}
                error={errors.number}
                touched={touched.number}
                isValid={formData.number.trim().length > 0}
              />
              <FloatingInput
                id="complement"
                label="Complemento"
                value={formData.complement}
                onChange={(v) => handleChange("complement", v)}
                onBlur={() => {}}
                optional
                isValid={true}
              />
            </div>

            {/* Recipient */}
            <FloatingInput
              id="recipient"
              label="Quem vai receber?"
              value={formData.recipient}
              onChange={(v) => handleChange("recipient", v)}
              onBlur={() => handleBlur("recipient")}
              error={errors.recipient}
              touched={touched.recipient}
              isValid={formData.recipient.trim().length > 0}
            />

            {/* Shipping Options */}
            <div className="space-y-3">
              <h3 className="text-base font-medium text-foreground">
                Escolha a entrega
              </h3>

              {/* Normal/PAC Option */}
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, shippingMethod: "normal" }))}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left",
                  formData.shippingMethod === "normal"
                    ? "border-accent bg-accent/5"
                    : "border-muted-foreground/20 hover:border-muted-foreground/40"
                )}
              >
                <div>
                  <p className="text-base font-medium text-foreground">PAC</p>
                  <p className="text-xs text-muted-foreground">{SHIPPING_OPTIONS.normal.estimatedDays}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={cn(
                    "text-base font-bold",
                    SHIPPING_OPTIONS.normal.cost === 0 ? "text-accent" : "text-foreground"
                  )}>
                    {SHIPPING_OPTIONS.normal.cost === 0 ? "Grátis" : formatCurrency(SHIPPING_OPTIONS.normal.cost)}
                  </span>
                  <div className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                    formData.shippingMethod === "normal" ? "border-accent bg-accent" : "border-muted-foreground/40"
                  )}>
                    {formData.shippingMethod === "normal" && (
                      <Check className="w-3 h-3 text-accent-foreground" />
                    )}
                  </div>
                </div>
              </button>

              {/* Express/SEDEX Option */}
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, shippingMethod: "express" }))}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left",
                  formData.shippingMethod === "express"
                    ? "border-accent bg-accent/5"
                    : "border-muted-foreground/20 hover:border-muted-foreground/40"
                )}
              >
                <div>
                  <p className="text-base font-medium text-foreground">SEDEX</p>
                  <p className="text-xs text-muted-foreground">{SHIPPING_OPTIONS.express.estimatedDays}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-base font-bold text-foreground">
                    {formatCurrency(SHIPPING_OPTIONS.express.cost)}
                  </span>
                  <div className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                    formData.shippingMethod === "express" ? "border-accent bg-accent" : "border-muted-foreground/40"
                  )}>
                    {formData.shippingMethod === "express" && (
                      <Check className="w-3 h-3 text-accent-foreground" />
                    )}
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Submit button */}
        <Button
          type="submit"
          disabled={!isFormValid}
          className={cn(
            "w-full h-14 mt-3 font-semibold rounded-full text-base flex items-center justify-center gap-2 transition-all",
            isFormValid 
              ? "bg-foreground hover:bg-foreground/90 text-background shadow-md" 
              : "bg-muted text-muted-foreground"
          )}
        >
          Continuar
          <ChevronRight className="w-5 h-5" />
        </Button>

        {/* Trust text */}
        <p className="text-xs text-muted-foreground text-center pt-2">
          Entrega garantida em todo o Brasil
        </p>
      </form>
    </div>
  );
};
