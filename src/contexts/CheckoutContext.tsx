import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface CustomerData {
  firstName: string;
  lastName: string;
  email: string;
  cpf: string;
  phone: string;
  wantsPromos: boolean;
}

export interface AddressData {
  recipient: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
}

export type ShippingOption = "normal" | "express" | "pickup";
export type PaymentMethod = "pix" | "credit_card";

export interface ShippingInfo {
  option: ShippingOption;
  cost: number;
  estimatedDays: string;
}

export const SHIPPING_OPTIONS: Record<ShippingOption, ShippingInfo> = {
  normal: { option: "normal", cost: 0, estimatedDays: "2 a 6 Dias" },
  express: { option: "express", cost: 17.23, estimatedDays: "1 a 3 Dias" },
  pickup: { option: "pickup", cost: 0, estimatedDays: "24 horas" },
};

// Step names for the 3-step checkout
export const CHECKOUT_STEPS = {
  1: "dados",
  2: "endereco",
  3: "pagamento",
} as const;

interface CheckoutContextType {
  currentStep: number;
  customerData: CustomerData;
  addressData: AddressData;
  shippingOption: ShippingOption;
  shippingCost: number;
  paymentMethod: PaymentMethod;
  couponCode: string;
  couponDiscount: number;
  isSummaryCollapsed: boolean;
  setCurrentStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setCustomerData: (data: CustomerData) => void;
  setAddressData: (data: AddressData) => void;
  setShippingOption: (option: ShippingOption) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  resetCheckout: () => void;
  setSummaryCollapsed: (collapsed: boolean) => void;
}

const initialCustomerData: CustomerData = {
  firstName: "",
  lastName: "",
  email: "",
  cpf: "",
  phone: "",
  wantsPromos: false,
};

const initialAddressData: AddressData = {
  recipient: "",
  cep: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
};

const CheckoutContext = createContext<CheckoutContextType | undefined>(undefined);

// Valid coupons
const VALID_COUPONS: Record<string, number> = {
  "NATAL10": 10,
  "AMALE20": 20,
  "DESCONTO15": 15,
  "DEKA": 5,
  "VERAO5": 5,
};

export const CheckoutProvider = ({ children }: { children: ReactNode }) => {
  // 3-step checkout: 1 = Dados, 2 = Endereço/Frete, 3 = Pagamento
  const [currentStep, setCurrentStepState] = useState(1);
  const [customerData, setCustomerData] = useState<CustomerData>(initialCustomerData);
  const [addressData, setAddressData] = useState<AddressData>(initialAddressData);
  const [shippingOption, setShippingOptionState] = useState<ShippingOption>("normal");
  const [shippingCost, setShippingCost] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [isSummaryCollapsed, setIsSummaryCollapsed] = useState(false);

  // Store current step in sessionStorage for presence tracking
  const setCurrentStep = (step: number) => {
    setCurrentStepState(step);
    const stepName = CHECKOUT_STEPS[step as keyof typeof CHECKOUT_STEPS] || "unknown";
    sessionStorage.setItem('checkout_current_step', stepName);
  };

  // Sync step to sessionStorage on mount and changes
  useEffect(() => {
    const stepName = CHECKOUT_STEPS[currentStep as keyof typeof CHECKOUT_STEPS] || "unknown";
    sessionStorage.setItem('checkout_current_step', stepName);
    return () => {
      sessionStorage.removeItem('checkout_current_step');
    };
  }, [currentStep]);

  const setSummaryCollapsed = (collapsed: boolean) => {
    setIsSummaryCollapsed(collapsed);
  };

  const nextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const setShippingOption = (option: ShippingOption) => {
    setShippingOptionState(option);
    setShippingCost(SHIPPING_OPTIONS[option].cost);
  };

  const applyCoupon = (code: string): boolean => {
    const upperCode = code.toUpperCase().trim();
    if (VALID_COUPONS[upperCode]) {
      setCouponCode(upperCode);
      setCouponDiscount(VALID_COUPONS[upperCode]);
      return true;
    }
    return false;
  };

  const removeCoupon = () => {
    setCouponCode("");
    setCouponDiscount(0);
  };

  const resetCheckout = () => {
    setCurrentStep(1);
    setCustomerData(initialCustomerData);
    setAddressData(initialAddressData);
    setShippingOptionState("normal");
    setShippingCost(0);
    setPaymentMethod("pix");
    setCouponCode("");
    setCouponDiscount(0);
    setIsSummaryCollapsed(false);
    sessionStorage.removeItem('checkout_current_step');
  };

  return (
    <CheckoutContext.Provider
      value={{
        currentStep,
        customerData,
        addressData,
        shippingOption,
        shippingCost,
        paymentMethod,
        couponCode,
        couponDiscount,
        isSummaryCollapsed,
        setCurrentStep,
        nextStep,
        prevStep,
        setCustomerData,
        setAddressData,
        setShippingOption,
        setPaymentMethod,
        applyCoupon,
        removeCoupon,
        resetCheckout,
        setSummaryCollapsed,
      }}
    >
      {children}
    </CheckoutContext.Provider>
  );
};

export const useCheckout = () => {
  const context = useContext(CheckoutContext);
  if (!context) {
    throw new Error("useCheckout must be used within a CheckoutProvider");
  }
  return context;
};
