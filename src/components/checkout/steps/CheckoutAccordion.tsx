import { useState, useEffect, useRef } from "react";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useCheckout, SHIPPING_OPTIONS } from "@/contexts/CheckoutContext";
import { useAbandonedCart } from "@/hooks/useAbandonedCart";
import { useCheckoutStepTracker } from "@/hooks/useCheckoutStepTracker";
import {
  validateCPF,
  validatePhone,
  validateEmail,
  validateCEP,
  formatCPF,
  formatPhone,
  formatCEP,
  formatCurrency,
  fetchAddressByCEP,
} from "@/lib/validators";
import { cn } from "@/lib/utils";
import { PagamentoStep } from "./PagamentoStep";
import { Loader2 } from "lucide-react";

interface CheckoutAccordionProps {
  onComplete: (orderId: string) => void;
}

type Section = "dados" | "endereco" | "pagamento";

interface DadosFormData {
  email: string;
  firstName: string;
  lastName: string;
  cpf: string;
  phone: string;
  wantsPromos: boolean;
}

interface EnderecoFormData {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  recipient: string;
  deliveryType: "receive" | "pickup";
  shippingMethod: "normal" | "express";
}

// Floating label input component - MOVED OUTSIDE to prevent re-creation on every render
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
          "h-14 px-4 pt-5 pb-2 rounded-full border-2 bg-card peer",
          touched && error
            ? "border-destructive"
            : "border-muted-foreground/30 focus-visible:border-primary"
        )}
      />
      <label
        htmlFor={id}
        className={cn(
          "absolute left-4 transition-all duration-200 pointer-events-none",
          "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base",
          "peer-focus:top-2 peer-focus:-translate-y-0 peer-focus:text-xs",
          value ? "top-2 -translate-y-0 text-xs" : "",
          touched && error ? "text-destructive" : "text-muted-foreground"
        )}
      >
        {label}
      </label>
    </div>
    {touched && error && <p className="text-destructive text-xs">{error}</p>}
  </div>
);

export const CheckoutAccordion = ({ onComplete }: CheckoutAccordionProps) => {
  const {
    customerData,
    setCustomerData,
    addressData,
    setAddressData,
    shippingOption,
    setShippingOption,
  } = useCheckout();
  const { saveAbandonedCart } = useAbandonedCart();
  
  const [activeSection, setActiveSection] = useState<Section>("dados");
  const [completedSections, setCompletedSections] = useState<Set<Section>>(new Set());
  
  const fullName = `${customerData.firstName} ${customerData.lastName}`.trim();
  const [dadosData, setDadosData] = useState<DadosFormData>({
    email: customerData.email,
    firstName: customerData.firstName,
    lastName: customerData.lastName,
    cpf: customerData.cpf,
    phone: customerData.phone,
    wantsPromos: customerData.wantsPromos,
  });
  const [dadosErrors, setDadosErrors] = useState<Record<string, string>>({});
  const [dadosTouched, setDadosTouched] = useState<Record<string, boolean>>({});

  const [enderecoData, setEnderecoData] = useState<EnderecoFormData>({
    cep: addressData.cep,
    street: addressData.street,
    number: addressData.number,
    complement: addressData.complement,
    neighborhood: addressData.neighborhood,
    city: addressData.city,
    state: addressData.state,
    recipient: addressData.recipient || fullName,
    deliveryType: shippingOption === "pickup" ? "pickup" : "receive",
    shippingMethod: shippingOption === "express" ? "express" : "normal",
  });
  const [enderecoErrors, setEnderecoErrors] = useState<Record<string, string>>({});
  const [enderecoTouched, setEnderecoTouched] = useState<Record<string, boolean>>({});
  const [isLoadingCEP, setIsLoadingCEP] = useState(false);
  const [addressLoaded, setAddressLoaded] = useState(!!addressData.street);

  const dadosSectionRef = useRef<HTMLDivElement>(null);
  const enderecoSectionRef = useRef<HTMLDivElement>(null);
  const pagamentoSectionRef = useRef<HTMLDivElement>(null);
  const cepInputRef = useRef<HTMLInputElement>(null);

  // Track checkout step changes
  useCheckoutStepTracker(activeSection);

  // Scroll to top of dados section on mount
  useEffect(() => {
    if (activeSection === "dados" && dadosSectionRef.current) {
      setTimeout(() => {
        dadosSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  }, []);

  const scrollToSection = (ref: React.RefObject<HTMLDivElement>, block: ScrollLogicalPosition = "start") => {
    setTimeout(() => {
      ref.current?.scrollIntoView({ behavior: "smooth", block });
    }, 100);
  };

  // Dados validation
  const validateDadosField = (field: string, value: string): string | undefined => {
    switch (field) {
      case "email":
        if (!value.trim()) return "*Campo obrigatório.";
        if (!validateEmail(value)) return "E-mail inválido";
        break;
      case "firstName":
      case "lastName":
        if (!value.trim()) return "*Campo obrigatório.";
        break;
      case "cpf":
        if (!value.trim()) return "*Campo obrigatório.";
        if (!validateCPF(value)) return "CPF inválido";
        break;
      case "phone":
        if (!value.trim()) return "*Campo obrigatório.";
        if (!validatePhone(value)) return "Telefone inválido";
        break;
    }
    return undefined;
  };

  const handleDadosChange = (field: keyof DadosFormData, value: string | boolean) => {
    let formattedValue = value;
    if (field === "cpf" && typeof value === "string") {
      formattedValue = formatCPF(value);
    } else if (field === "phone" && typeof value === "string") {
      formattedValue = formatPhone(value);
    }
    setDadosData((prev) => ({ ...prev, [field]: formattedValue }));
    if (dadosErrors[field]) {
      setDadosErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleDadosBlur = (field: string) => {
    setDadosTouched((prev) => ({ ...prev, [field]: true }));
    const error = validateDadosField(field, dadosData[field as keyof DadosFormData] as string);
    setDadosErrors((prev) => ({ ...prev, [field]: error }));
  };

  const isDadosValid =
    validateEmail(dadosData.email) &&
    dadosData.firstName.trim().length > 0 &&
    dadosData.lastName.trim().length > 0 &&
    validateCPF(dadosData.cpf) &&
    validatePhone(dadosData.phone);

  const handleDadosSubmit = () => {
    const fields = ["email", "firstName", "lastName", "cpf", "phone"];
    let isValid = true;
    const newErrors: Record<string, string> = {};
    
    fields.forEach((field) => {
      const error = validateDadosField(field, dadosData[field as keyof DadosFormData] as string);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });
    
    setDadosErrors(newErrors);
    setDadosTouched({ email: true, firstName: true, lastName: true, cpf: true, phone: true });

    if (isValid) {
      setCustomerData({
        ...customerData,
        email: dadosData.email,
        firstName: dadosData.firstName,
        lastName: dadosData.lastName,
        cpf: dadosData.cpf,
        phone: dadosData.phone,
        wantsPromos: dadosData.wantsPromos,
      });
      setCompletedSections((prev) => new Set([...prev, "dados"]));
      setActiveSection("endereco");
      scrollToSection(enderecoSectionRef, "center");
      
      if (!enderecoData.recipient) {
        setEnderecoData((prev) => ({ 
          ...prev, 
          recipient: `${dadosData.firstName} ${dadosData.lastName}`.trim() 
        }));
      }
    }
  };

  // Endereco validation
  const validateEnderecoField = (field: string, value: string): string | undefined => {
    switch (field) {
      case "cep":
        if (!value.trim()) return "Campo obrigatório.";
        if (!validateCEP(value)) return "CEP inválido.";
        break;
      case "number":
      case "recipient":
        if (!value.trim()) return "Campo obrigatório.";
        break;
    }
    return undefined;
  };

  const handleEnderecoChange = (field: keyof EnderecoFormData, value: string) => {
    let formattedValue = value;
    if (field === "cep") {
      formattedValue = formatCEP(value);
      if (formattedValue !== enderecoData.cep) {
        setAddressLoaded(false);
      }
    }
    setEnderecoData((prev) => ({ ...prev, [field]: formattedValue }));
    if (enderecoErrors[field]) {
      setEnderecoErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleEnderecoBlur = (field: string) => {
    setEnderecoTouched((prev) => ({ ...prev, [field]: true }));
    const error = validateEnderecoField(field, enderecoData[field as keyof EnderecoFormData] as string);
    setEnderecoErrors((prev) => ({ ...prev, [field]: error }));
  };

  useEffect(() => {
    const cleanCEP = enderecoData.cep.replace(/\D/g, "");
    if (cleanCEP.length === 8 && !addressLoaded) {
      setIsLoadingCEP(true);
      fetchAddressByCEP(cleanCEP).then((data) => {
        setIsLoadingCEP(false);
        if (data) {
          setEnderecoData((prev) => ({
            ...prev,
            street: data.logradouro || "",
            neighborhood: data.bairro || "",
            city: data.localidade || "",
            state: data.uf || "",
          }));
          setAddressLoaded(true);
          setEnderecoErrors((prev) => ({ ...prev, cep: undefined }));
        }
      });
    }
  }, [enderecoData.cep, addressLoaded]);

  const handleClearCep = () => {
    setEnderecoData((prev) => ({ ...prev, cep: "", street: "", neighborhood: "", city: "", state: "" }));
    setAddressLoaded(false);
    setTimeout(() => cepInputRef.current?.focus(), 100);
  };

  const isEnderecoValid =
    validateCEP(enderecoData.cep) &&
    addressLoaded &&
    enderecoData.number.trim().length > 0 &&
    enderecoData.recipient.trim().length > 0;

  const handleEnderecoSubmit = () => {
    const fields = ["cep", "number", "recipient"];
    let isValid = true;
    const newErrors: Record<string, string> = {};

    fields.forEach((field) => {
      const error = validateEnderecoField(field, enderecoData[field as keyof EnderecoFormData] as string);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });

    if (!addressLoaded) {
      newErrors.cep = "CEP inválido ou não encontrado.";
      isValid = false;
    }

    setEnderecoErrors(newErrors);
    setEnderecoTouched({ cep: true, number: true, recipient: true });

    if (isValid) {
      if (enderecoData.deliveryType === "pickup") {
        setShippingOption("pickup");
      } else {
        setShippingOption(enderecoData.shippingMethod);
      }

      setAddressData({
        recipient: enderecoData.recipient,
        cep: enderecoData.cep,
        street: enderecoData.street,
        number: enderecoData.number,
        complement: enderecoData.complement,
        neighborhood: enderecoData.neighborhood,
        city: enderecoData.city,
        state: enderecoData.state,
      });

      setCompletedSections((prev) => new Set([...prev, "endereco"]));
      setActiveSection("pagamento");
      scrollToSection(pagamentoSectionRef);
    }
  };

  const handleEditSection = (section: Section) => {
    setActiveSection(section);
    if (section === "dados") scrollToSection(dadosSectionRef);
    if (section === "endereco") scrollToSection(enderecoSectionRef);
    if (section === "pagamento") scrollToSection(pagamentoSectionRef);
  };

  return (
    <div className="space-y-6">
      {/* DADOS PESSOAIS SECTION */}
      <div ref={dadosSectionRef} className="scroll-mt-24">
        {completedSections.has("dados") && activeSection !== "dados" ? (
          // Collapsed state
          <div className="border-b border-border pb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-light text-foreground">Dados pessoais</h2>
              <button
                type="button"
                onClick={() => handleEditSection("dados")}
                className="text-muted-foreground hover:text-foreground text-sm underline"
              >
                Editar
              </button>
            </div>
            <div className="text-sm text-primary mb-3">
              <p>E-mail: {dadosData.email}</p>
            </div>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>{dadosData.firstName} {dadosData.lastName}</p>
              <p>{dadosData.phone}</p>
            </div>
          </div>
        ) : activeSection === "dados" ? (
          // Expanded form
          <div className="space-y-4">
            <h2 className="text-2xl font-light text-foreground mb-6">Dados pessoais</h2>
            
            <FloatingInput
              id="email"
              label="E-mail"
              type="email"
              inputMode="email"
              value={dadosData.email}
              onChange={(v) => handleDadosChange("email", v)}
              onBlur={() => handleDadosBlur("email")}
              error={dadosErrors.email}
              touched={dadosTouched.email}
            />

            <div className="grid grid-cols-2 gap-3">
              <FloatingInput
                id="firstName"
                label="Primeiro nome"
                value={dadosData.firstName}
                onChange={(v) => handleDadosChange("firstName", v)}
                onBlur={() => handleDadosBlur("firstName")}
                error={dadosErrors.firstName}
                touched={dadosTouched.firstName}
              />
              <FloatingInput
                id="lastName"
                label="Último nome"
                value={dadosData.lastName}
                onChange={(v) => handleDadosChange("lastName", v)}
                onBlur={() => handleDadosBlur("lastName")}
                error={dadosErrors.lastName}
                touched={dadosTouched.lastName}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FloatingInput
                id="cpf"
                label="CPF"
                inputMode="numeric"
                maxLength={14}
                value={dadosData.cpf}
                onChange={(v) => handleDadosChange("cpf", v)}
                onBlur={() => handleDadosBlur("cpf")}
                error={dadosErrors.cpf}
                touched={dadosTouched.cpf}
              />
              <FloatingInput
                id="phone"
                label="Telefone"
                type="tel"
                inputMode="numeric"
                maxLength={15}
                value={dadosData.phone}
                onChange={(v) => handleDadosChange("phone", v)}
                onBlur={() => handleDadosBlur("phone")}
                error={dadosErrors.phone}
                touched={dadosTouched.phone}
              />
            </div>

            <div className="flex items-center space-x-3 pt-2">
              <Checkbox
                id="wantsPromos"
                checked={dadosData.wantsPromos}
                onCheckedChange={(checked) => handleDadosChange("wantsPromos", checked === true)}
                className="w-5 h-5 rounded border-2"
              />
              <label htmlFor="wantsPromos" className="text-sm text-foreground cursor-pointer">
                Quero receber e-mails com promoções.
              </label>
            </div>

            <Button
              type="button"
              onClick={handleDadosSubmit}
              disabled={!isDadosValid}
              className="w-full h-14 mt-4 bg-foreground hover:bg-foreground/90 text-background font-medium rounded-full text-base flex items-center justify-center gap-2"
            >
              Continuar
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        ) : null}
      </div>

      {/* ENDEREÇO SECTION */}
      <div ref={enderecoSectionRef} className="scroll-mt-24">
        {completedSections.has("endereco") && activeSection !== "endereco" ? (
          // Collapsed state
          <div className="border-b border-border pb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-light text-foreground">Entrega</h2>
              <button
                type="button"
                onClick={() => handleEditSection("endereco")}
                className="text-muted-foreground hover:text-foreground text-sm underline"
              >
                Editar
              </button>
            </div>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>{enderecoData.street} {enderecoData.number}</p>
              <p>{enderecoData.neighborhood} - {enderecoData.city} - {enderecoData.state}</p>
              <p>{enderecoData.cep}</p>
            </div>
            <div className="text-sm text-muted-foreground mt-3">
              <div className="flex justify-between">
                <div>
                  <p className="text-foreground">Pacote 1</p>
                  <p>{enderecoData.shippingMethod === "express" ? SHIPPING_OPTIONS.express.estimatedDays : SHIPPING_OPTIONS.normal.estimatedDays}</p>
                </div>
                <p className="text-foreground">
                  {enderecoData.shippingMethod === "express" 
                    ? formatCurrency(SHIPPING_OPTIONS.express.cost) 
                    : SHIPPING_OPTIONS.normal.cost === 0 ? "Grátis" : formatCurrency(SHIPPING_OPTIONS.normal.cost)}
                </p>
              </div>
            </div>
          </div>
        ) : activeSection === "endereco" ? (
          // Expanded form
          <div className="space-y-5">
            <h2 className="text-2xl font-light text-foreground mb-6">Entrega</h2>


            {/* CEP Input */}
            <div className="space-y-2">
              <div className="relative">
                <Input
                  ref={cepInputRef}
                  id="cep"
                  type="text"
                  inputMode="numeric"
                  placeholder=" "
                  value={enderecoData.cep}
                  onChange={(e) => handleEnderecoChange("cep", e.target.value)}
                  onBlur={() => handleEnderecoBlur("cep")}
                  maxLength={9}
                  className={cn(
                    "h-14 px-4 pt-5 pb-2 rounded-full border-2 bg-card peer",
                    enderecoTouched.cep && enderecoErrors.cep
                      ? "border-destructive"
                      : "border-muted-foreground/30 focus-visible:border-primary"
                  )}
                />
                <label
                  htmlFor="cep"
                  className={cn(
                    "absolute left-4 transition-all duration-200 pointer-events-none",
                    "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base",
                    "peer-focus:top-2 peer-focus:-translate-y-0 peer-focus:text-xs",
                    enderecoData.cep ? "top-2 -translate-y-0 text-xs" : "",
                    enderecoTouched.cep && enderecoErrors.cep ? "text-destructive" : "text-muted-foreground"
                  )}
                >
                  CEP
                </label>
                {isLoadingCEP && (
                  <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary animate-spin" />
                )}
              </div>
              {enderecoTouched.cep && enderecoErrors.cep && (
                <p className="text-destructive text-sm">{enderecoErrors.cep}</p>
              )}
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

            {addressLoaded && (
              <>
                <div className="space-y-2">
                  <h3 className="text-lg font-medium text-foreground">
                    Endereço de entrega
                  </h3>
                  <div>
                    <p className="text-foreground">{enderecoData.street}</p>
                    <p className="text-foreground">
                      {enderecoData.neighborhood} - {enderecoData.city} - {enderecoData.state}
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

                <div className="grid grid-cols-2 gap-3">
                  <FloatingInput
                    id="number"
                    label="Número"
                    inputMode="numeric"
                    value={enderecoData.number}
                    onChange={(v) => handleEnderecoChange("number", v)}
                    onBlur={() => handleEnderecoBlur("number")}
                    error={enderecoErrors.number}
                    touched={enderecoTouched.number}
                  />
                  <div className="relative">
                    <Input
                      id="complement"
                      type="text"
                      placeholder=" "
                      value={enderecoData.complement}
                      onChange={(e) => handleEnderecoChange("complement", e.target.value)}
                      className="h-14 px-4 pt-5 pb-2 rounded-full border-2 bg-card border-muted-foreground/30 focus-visible:border-primary peer"
                    />
                    <label
                      htmlFor="complement"
                      className={cn(
                        "absolute left-4 transition-all duration-200 pointer-events-none text-muted-foreground",
                        "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm",
                        "peer-focus:top-2 peer-focus:-translate-y-0 peer-focus:text-xs",
                        enderecoData.complement ? "top-2 -translate-y-0 text-xs" : ""
                      )}
                    >
                      Complemento
                    </label>
                  </div>
                </div>

                <FloatingInput
                  id="recipient"
                  label="Destinatário"
                  value={enderecoData.recipient}
                  onChange={(v) => handleEnderecoChange("recipient", v)}
                  onBlur={() => handleEnderecoBlur("recipient")}
                  error={enderecoErrors.recipient}
                  touched={enderecoTouched.recipient}
                />

                {enderecoData.deliveryType === "receive" && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-foreground">Forma de entrega</h3>
                    
                    <button
                      type="button"
                      onClick={() => setEnderecoData((prev) => ({ ...prev, shippingMethod: "normal" }))}
                      className={cn(
                        "w-full flex items-center justify-between p-4 rounded-3xl border-2 transition-all",
                        enderecoData.shippingMethod === "normal"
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
                          enderecoData.shippingMethod === "normal" ? "border-primary bg-primary" : "border-muted-foreground/50"
                        )}>
                          {enderecoData.shippingMethod === "normal" && (
                            <div className="w-2 h-2 rounded-full bg-background" />
                          )}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setEnderecoData((prev) => ({ ...prev, shippingMethod: "express" }))}
                      className={cn(
                        "w-full flex items-center justify-between p-4 rounded-3xl border-2 transition-all",
                        enderecoData.shippingMethod === "express"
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
                          enderecoData.shippingMethod === "express" ? "border-primary bg-primary" : "border-muted-foreground/50"
                        )}>
                          {enderecoData.shippingMethod === "express" && (
                            <div className="w-2 h-2 rounded-full bg-background" />
                          )}
                        </div>
                      </div>
                    </button>
                  </div>
                )}
              </>
            )}

            <Button
              type="button"
              onClick={handleEnderecoSubmit}
              disabled={!isEnderecoValid}
              className="w-full h-14 mt-4 bg-foreground hover:bg-foreground/90 text-background font-medium rounded-full text-base flex items-center justify-center gap-2"
            >
              Continuar
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        ) : null}
      </div>

      {/* PAGAMENTO SECTION */}
      <div ref={pagamentoSectionRef} className="scroll-mt-24">
        {activeSection === "pagamento" && (
          <div>
            <h2 className="text-2xl font-light text-foreground mb-6">Pagamento</h2>
            <PagamentoStep onComplete={onComplete} />
          </div>
        )}
      </div>
    </div>
  );
};
