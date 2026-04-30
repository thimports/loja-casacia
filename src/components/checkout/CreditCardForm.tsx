import { useState, useEffect } from "react";
import { CreditCard, Lock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface CardData {
  number: string;
  holderName: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  installments: number;
  totalWithInterest: number; // valor total com juros em centavos
}

// Taxas de juros por parcela (conforme tabela PayoutBR)
const INSTALLMENT_RATES: Record<number, number> = {
  1: 0,
  2: 22.99,
  3: 23.45,
  4: 24.80,
  5: 25.40,
  6: 26.50,
  7: 27.50,
  8: 29.50,
  9: 30.50,
  10: 32.00,
  11: 33.50,
  12: 35.30,
};

interface CreditCardFormProps {
  onCardDataChange: (data: CardData, isValid: boolean) => void;
  totalAmount: number;
}

type CardBrand = "visa" | "mastercard" | "amex" | "elo" | "hipercard" | "unknown";

const detectCardBrand = (number: string): CardBrand => {
  const cleanNumber = number.replace(/\s/g, "");
  
  if (/^4/.test(cleanNumber)) return "visa";
  if (/^5[1-5]/.test(cleanNumber) || /^2[2-7]/.test(cleanNumber)) return "mastercard";
  if (/^3[47]/.test(cleanNumber)) return "amex";
  if (/^(636368|438935|504175|451416|636297|5067|4576|4011|506699)/.test(cleanNumber)) return "elo";
  if (/^(606282|3841)/.test(cleanNumber)) return "hipercard";
  
  return "unknown";
};

const formatCardNumber = (value: string): string => {
  const cleanValue = value.replace(/\D/g, "").slice(0, 16);
  const groups = cleanValue.match(/.{1,4}/g);
  return groups ? groups.join(" ") : cleanValue;
};

const formatExpiry = (value: string): string => {
  const cleanValue = value.replace(/\D/g, "").slice(0, 4);
  if (cleanValue.length >= 2) {
    return `${cleanValue.slice(0, 2)}/${cleanValue.slice(2)}`;
  }
  return cleanValue;
};

const brandColors: Record<CardBrand, string> = {
  visa: "text-blue-600",
  mastercard: "text-orange-500",
  amex: "text-blue-500",
  elo: "text-yellow-500",
  hipercard: "text-red-500",
  unknown: "text-muted-foreground",
};

const brandNames: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  elo: "Elo",
  hipercard: "Hipercard",
  unknown: "",
};

export const CreditCardForm = ({ onCardDataChange, totalAmount }: CreditCardFormProps) => {
  const [cardNumber, setCardNumber] = useState("");
  const [holderName, setHolderName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [installments, setInstallments] = useState("1");
  const [cardBrand, setCardBrand] = useState<CardBrand>("unknown");

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const cleanNumber = cardNumber.replace(/\s/g, "");
    setCardBrand(detectCardBrand(cleanNumber));
  }, [cardNumber]);

  // Gerar opções de parcelamento com juros
  const generateInstallmentOptions = () => {
    const options = [];
    for (let i = 1; i <= 12; i++) {
      const interestRate = INSTALLMENT_RATES[i];
      const totalWithInterest = i === 1 
        ? totalAmount 
        : totalAmount * (1 + interestRate / 100);
      const installmentValue = totalWithInterest / i;
      
      let label: string;
      if (i === 1) {
        label = `1x de R$ ${installmentValue.toFixed(2).replace(".", ",")} sem juros`;
      } else {
        label = `${i}x de R$ ${installmentValue.toFixed(2).replace(".", ",")}`;
      }
      
      options.push({ 
        value: i.toString(), 
        label, 
        totalWithInterest: Math.round(totalWithInterest * 100) // em centavos
      });
    }
    return options;
  };

  const installmentOptions = generateInstallmentOptions();

  useEffect(() => {
    const cleanNumber = cardNumber.replace(/\s/g, "");
    const [month, year] = expiry.split("/");
    
    const newErrors: Record<string, string> = {};
    
    if (cleanNumber && cleanNumber.length < 13) {
      newErrors.number = "Número inválido";
    }
    
    if (holderName && holderName.length < 3) {
      newErrors.holderName = "Nome muito curto";
    }
    
    if (expiry && expiry.length === 5) {
      const monthNum = parseInt(month);
      if (monthNum < 1 || monthNum > 12) {
        newErrors.expiry = "Mês inválido";
      }
    }
    
    if (cvv && (cvv.length < 3 || cvv.length > 4)) {
      newErrors.cvv = "CVV inválido";
    }
    
    setErrors(newErrors);
    
    const isValid = 
      cleanNumber.length >= 13 &&
      holderName.length >= 3 &&
      expiry.length === 5 &&
      cvv.length >= 3 &&
      Object.keys(newErrors).length === 0;

    // Encontrar o valor total com juros para a parcela selecionada
    const selectedOption = installmentOptions.find(opt => opt.value === installments);
    const totalWithInterest = selectedOption?.totalWithInterest || Math.round(totalAmount * 100);

    onCardDataChange({
      number: cleanNumber,
      holderName,
      expiryMonth: month || "",
      expiryYear: year ? `20${year}` : "",
      cvv,
      installments: parseInt(installments),
      totalWithInterest,
    }, isValid);
  }, [cardNumber, holderName, expiry, cvv, installments, onCardDataChange, totalAmount]);


  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Lock className="w-4 h-4" />
        <span>Seus dados estão protegidos</span>
      </div>

      {/* Card Number */}
      <div className="space-y-2">
        <Label htmlFor="cardNumber">Número do cartão</Label>
        <div className="relative">
          <Input
            id="cardNumber"
            type="text"
            inputMode="numeric"
            placeholder="0000 0000 0000 0000"
            value={cardNumber}
            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
            className={cn(
              "pr-20",
              errors.number && "border-destructive"
            )}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {cardBrand !== "unknown" && (
              <span className={cn("text-xs font-medium", brandColors[cardBrand])}>
                {brandNames[cardBrand]}
              </span>
            )}
            <CreditCard className={cn("w-5 h-5", brandColors[cardBrand])} />
          </div>
        </div>
        {errors.number && <p className="text-xs text-destructive">{errors.number}</p>}
      </div>

      {/* Holder Name */}
      <div className="space-y-2">
        <Label htmlFor="holderName">Nome no cartão</Label>
        <Input
          id="holderName"
          type="text"
          placeholder="Como está impresso no cartão"
          value={holderName}
          onChange={(e) => setHolderName(e.target.value.toUpperCase())}
          className={cn(errors.holderName && "border-destructive")}
        />
        {errors.holderName && <p className="text-xs text-destructive">{errors.holderName}</p>}
      </div>

      {/* Expiry and CVV */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="expiry">Validade</Label>
          <Input
            id="expiry"
            type="text"
            inputMode="numeric"
            placeholder="MM/AA"
            value={expiry}
            onChange={(e) => setExpiry(formatExpiry(e.target.value))}
            className={cn(errors.expiry && "border-destructive")}
          />
          {errors.expiry && <p className="text-xs text-destructive">{errors.expiry}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="cvv">CVV</Label>
          <Input
            id="cvv"
            type="text"
            inputMode="numeric"
            placeholder="000"
            value={cvv}
            onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
            className={cn(errors.cvv && "border-destructive")}
          />
          {errors.cvv && <p className="text-xs text-destructive">{errors.cvv}</p>}
        </div>
      </div>

      {/* Installments */}
      <div className="space-y-2">
        <Label htmlFor="installments">Parcelas</Label>
        <Select value={installments} onValueChange={setInstallments}>
          <SelectTrigger>
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            {installmentOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
