import { useState, useEffect, useRef } from "react";
import { ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCheckout, SHIPPING_OPTIONS } from "@/contexts/CheckoutContext";
import { useAbandonedCart } from "@/hooks/useAbandonedCart";
import { useCheckoutStepTracker } from "@/hooks/useCheckoutStepTracker";
import { validateCEP, formatCEP, fetchAddressByCEP, formatCurrency } from "@/lib/validators";
import { cn } from "@/lib/utils";

interface FormErrors {
  cep?: string;
  number?: string;
  recipient?: string;
}

export const EnderecoStep = () => {
  const { 
    addressData, 
    setAddressData, 
    customerData, 
    shippingOption,
    setShippingOption,
    nextStep, 
  } = useCheckout();
  const { saveAbandonedCart } = useAbandonedCart();
  useCheckoutStepTracker('endereco');
  
  const fullName = `${customerData.firstName} ${customerData.lastName}`.trim();
  
  const [deliveryType] = useState<"receive">("receive");
  const [formData, setFormData] = useState({
    cep: addressData.cep,
    number: addressData.number,
    complement: addressData.complement,
    recipient: addressData.recipient || fullName,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isLoadingCEP, setIsLoadingCEP] = useState(false);
  const [addressLoaded, setAddressLoaded] = useState(!!addressData.street);
  const [loadedAddress, setLoadedAddress] = useState({
    street: addressData.street,
    neighborhood: addressData.neighborhood,
    city: addressData.city,
    state: addressData.state,
  });
  const [selectedShipping, setSelectedShipping] = useState<"normal" | "express">(
    shippingOption === "express" ? "express" : "normal"
  );
  const cepInputRef = useRef<HTMLInputElement>(null);

  // Auto-focus CEP field
  useEffect(() => {
    if (!formData.cep) {
      setTimeout(() => cepInputRef.current?.focus(), 100);
    }
  }, []);

  const handleChange = (field: keyof typeof formData, value: string) => {
    let formattedValue = value;
    
    if (field === "cep") {
      formattedValue = formatCEP(value);
      if (formattedValue !== formData.cep) {
        setAddressLoaded(false);
      }
    }

    const newFormData = { ...formData, [field]: formattedValue };
    setFormData(newFormData);

    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }

    // Save abandoned cart when user types CEP
    if (field === "cep" && formattedValue.replace(/\D/g, "").length >= 5) {
      saveAbandonedCart(customerData, { ...addressData, cep: formattedValue }, "endereco");
    }
  };

  const handleBlur = (field: keyof FormErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field);
  };

  const validateField = (field: keyof FormErrors): boolean => {
    let error: string | undefined;
    
    switch (field) {
      case "cep":
        if (!formData.cep.trim()) {
          error = "Campo obrigatório.";
        } else if (!validateCEP(formData.cep)) {
          error = "CEP inválido.";
        }
        break;
      case "number":
        if (!formData.number.trim()) {
          error = "Campo obrigatório.";
        }
        break;
      case "recipient":
        if (!formData.recipient.trim()) {
          error = "Campo obrigatório.";
        }
        break;
    }
    
    setErrors((prev) => ({ ...prev, [field]: error }));
    return !error;
  };

  // Auto-fill address when CEP is complete
  useEffect(() => {
    const cleanCEP = formData.cep.replace(/\D/g, "");
    if (cleanCEP.length === 8 && !addressLoaded) {
      setIsLoadingCEP(true);
      fetchAddressByCEP(cleanCEP).then((data) => {
        setIsLoadingCEP(false);
        if (data) {
          setLoadedAddress({
            street: data.logradouro || "",
            neighborhood: data.bairro || "",
            city: data.localidade || "",
            state: data.uf || "",
          });
          setAddressLoaded(true);
          setErrors((prev) => ({ ...prev, cep: undefined }));
        }
      });
    }
  }, [formData.cep, addressLoaded]);

  const handleClearCep = () => {
    setFormData((prev) => ({ ...prev, cep: "" }));
    setAddressLoaded(false);
    setLoadedAddress({ street: "", neighborhood: "", city: "", state: "" });
    setTimeout(() => cepInputRef.current?.focus(), 100);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const isCepValid = validateField("cep");
    const isNumberValid = validateField("number");
    const isRecipientValid = validateField("recipient");
    
    setTouched({ cep: true, number: true, recipient: true });

    if (!isCepValid || !isNumberValid || !isRecipientValid || !addressLoaded) {
      return;
    }

    // Set shipping option
    setShippingOption(selectedShipping);
    
    // Save address data
    setAddressData({
      recipient: formData.recipient,
      cep: formData.cep,
      street: loadedAddress.street,
      number: formData.number,
      complement: formData.complement,
      neighborhood: loadedAddress.neighborhood,
      city: loadedAddress.city,
      state: loadedAddress.state,
    });
    
    nextStep();
  };

  const isFormValid = 
    validateCEP(formData.cep) && 
    addressLoaded && 
    formData.number.trim().length > 0 &&
    formData.recipient.trim().length > 0;

  return (
    <div className="px-4 py-6 max-w-lg mx-auto lg:mx-0">
      <form onSubmit={handleSubmit} className="space-y-6">

        {/* CEP Input with floating label */}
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
                    "h-14 px-4 pt-5 pb-2 rounded-full border-2 bg-card peer",
                touched.cep && errors.cep 
                  ? "border-destructive focus-visible:ring-destructive" 
                  : "border-muted-foreground/30 focus-visible:border-primary"
              )}
            />
            <label 
              htmlFor="cep"
              className={cn(
                "absolute left-4 transition-all duration-200 pointer-events-none",
                "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base",
                "peer-focus:top-2 peer-focus:-translate-y-0 peer-focus:text-xs",
                formData.cep ? "top-2 -translate-y-0 text-xs" : "",
                touched.cep && errors.cep ? "text-destructive" : "text-muted-foreground"
              )}
            >
              CEP
            </label>
            {isLoadingCEP && (
              <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary animate-spin" />
            )}
          </div>

          {touched.cep && errors.cep && (
            <p className="text-destructive text-sm">{errors.cep}</p>
          )}

          {/* Link "Não sei meu CEP" */}
          <a
            href="https://buscacepinter.correios.com.br/app/endereco/index.php"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-foreground underline text-sm hover:opacity-70"
          >
            Não sei meu CEP
            <ChevronRight className="w-4 h-4" />
          </a>
        </div>

        {/* Address details after CEP is loaded */}
        {addressLoaded && (
          <>
            {/* Endereço section */}
            <div className="space-y-2">
              <h2 className="text-lg font-medium text-foreground">
                Endereço de entrega
              </h2>
              <div>
                <p className="text-foreground">{loadedAddress.street}</p>
                <p className="text-foreground">
                  {loadedAddress.neighborhood} - {loadedAddress.city} - {loadedAddress.state}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClearCep}
                className="text-foreground underline text-sm hover:opacity-70"
              >
                Alterar
              </button>
            </div>

            {/* Número and Complemento row */}
            <div className="grid grid-cols-2 gap-3">
              {/* Número */}
              <div className="space-y-1">
                <div className="relative">
                  <Input
                    id="number"
                    type="text"
                    inputMode="numeric"
                    placeholder=" "
                    value={formData.number}
                    onChange={(e) => handleChange("number", e.target.value)}
                    onBlur={() => handleBlur("number")}
                    className={cn(
                      "h-14 px-4 pt-5 pb-2 rounded-full border-2 bg-card peer",
                      touched.number && errors.number 
                        ? "border-destructive focus-visible:ring-destructive" 
                        : "border-muted-foreground/30 focus-visible:border-primary"
                    )}
                  />
                  <label 
                    htmlFor="number"
                    className={cn(
                      "absolute left-4 transition-all duration-200 pointer-events-none",
                      "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base",
                      "peer-focus:top-2 peer-focus:-translate-y-0 peer-focus:text-xs",
                      formData.number ? "top-2 -translate-y-0 text-xs" : "",
                      touched.number && errors.number ? "text-destructive" : "text-muted-foreground"
                    )}
                  >
                    Número
                  </label>
                </div>
                {touched.number && errors.number && (
                  <p className="text-destructive text-xs">{errors.number}</p>
                )}
              </div>

              {/* Complemento */}
              <div className="relative">
                <Input
                  id="complement"
                  type="text"
                  placeholder=" "
                  value={formData.complement}
                  onChange={(e) => handleChange("complement", e.target.value)}
                  className="h-14 px-4 pt-5 pb-2 rounded-full border-2 bg-card border-muted-foreground/30 focus-visible:border-primary peer"
                />
                <label 
                  htmlFor="complement"
                  className={cn(
                    "absolute left-4 transition-all duration-200 pointer-events-none text-muted-foreground",
                    "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm",
                    "peer-focus:top-2 peer-focus:-translate-y-0 peer-focus:text-xs",
                    formData.complement ? "top-2 -translate-y-0 text-xs" : ""
                  )}
                >
                  Complemento
                </label>
              </div>
            </div>

            {/* Destinatário */}
            <div className="space-y-1">
              <div className="relative">
                <Input
                  id="recipient"
                  type="text"
                  placeholder=" "
                  value={formData.recipient}
                  onChange={(e) => handleChange("recipient", e.target.value)}
                  onBlur={() => handleBlur("recipient")}
                  className={cn(
                    "h-14 px-4 pt-5 pb-2 rounded-full border-2 bg-card peer",
                    touched.recipient && errors.recipient 
                      ? "border-destructive focus-visible:ring-destructive" 
                      : "border-muted-foreground/30 focus-visible:border-primary"
                  )}
                />
                <label 
                  htmlFor="recipient"
                  className={cn(
                    "absolute left-4 transition-all duration-200 pointer-events-none",
                    "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base",
                    "peer-focus:top-2 peer-focus:-translate-y-0 peer-focus:text-xs",
                    formData.recipient ? "top-2 -translate-y-0 text-xs" : "",
                    touched.recipient && errors.recipient ? "text-destructive" : "text-muted-foreground"
                  )}
                >
                  Destinatário
                </label>
              </div>
              {touched.recipient && errors.recipient && (
                <p className="text-destructive text-xs">{errors.recipient}</p>
              )}
            </div>

            {/* Forma de entrega - only for "receive" type */}
            {deliveryType === "receive" && (
              <div className="space-y-4">
                <h2 className="text-lg font-medium text-foreground">Forma de entrega</h2>
                
                {/* Normal shipping */}
                <button
                  type="button"
                  onClick={() => setSelectedShipping("normal")}
                  className={cn(
                    "w-full flex items-center justify-between p-4 rounded-3xl border-2 transition-all",
                    selectedShipping === "normal"
                      ? "border-primary bg-primary/5"
                      : "border-muted-foreground/30 hover:border-muted-foreground/50"
                  )}
                >
                  <div className="text-left">
                    <p className="font-medium text-foreground">Pac</p>
                    <p className="text-sm text-muted-foreground">{SHIPPING_OPTIONS.normal.estimatedDays}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-foreground">
                      {SHIPPING_OPTIONS.normal.cost === 0 ? "Grátis" : formatCurrency(SHIPPING_OPTIONS.normal.cost)}
                    </span>
                    <div className={cn(
                      "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                      selectedShipping === "normal" ? "border-primary bg-primary" : "border-muted-foreground/50"
                    )}>
                      {selectedShipping === "normal" && (
                        <div className="w-2 h-2 rounded-full bg-background" />
                      )}
                    </div>
                  </div>
                </button>

                {/* Express shipping */}
                <button
                  type="button"
                  onClick={() => setSelectedShipping("express")}
                  className={cn(
                    "w-full flex items-center justify-between p-4 rounded-3xl border-2 transition-all",
                    selectedShipping === "express"
                      ? "border-primary bg-primary/5"
                      : "border-muted-foreground/30 hover:border-muted-foreground/50"
                  )}
                >
                  <div className="text-left">
                    <p className="font-medium text-foreground">Sedex</p>
                    <p className="text-sm text-muted-foreground">{SHIPPING_OPTIONS.express.estimatedDays}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-foreground">
                      {formatCurrency(SHIPPING_OPTIONS.express.cost)}
                    </span>
                    <div className={cn(
                      "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                      selectedShipping === "express" ? "border-primary bg-primary" : "border-muted-foreground/50"
                    )}>
                      {selectedShipping === "express" && (
                        <div className="w-2 h-2 rounded-full bg-background" />
                      )}
                    </div>
                  </div>
                </button>
              </div>
            )}
          </>
        )}

        {/* Separator */}
        <div className="border-t border-border my-6" />

        {/* Payment section preview */}
        <div>
          <h2 className="text-2xl font-light text-foreground mb-3">Pagamento</h2>
          <p className="text-muted-foreground">Aguardando o preenchimento dos dados</p>
        </div>

        {/* Submit button */}
        <Button
          type="submit"
          disabled={!isFormValid}
          className="w-full h-14 mt-4 bg-foreground hover:bg-foreground/90 text-background font-medium rounded-full text-base flex items-center justify-center gap-2"
        >
          Continuar para Pagamento
          <ChevronRight className="w-5 h-5" />
        </Button>
      </form>
    </div>
  );
};
