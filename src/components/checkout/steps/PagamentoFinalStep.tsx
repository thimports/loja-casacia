import { useCheckoutStepTracker } from "@/hooks/useCheckoutStepTracker";
import { PagamentoStep } from "./PagamentoStep";

interface PagamentoFinalStepProps {
  onComplete: (orderId: string) => void;
  onPixPaymentStart?: (pixCode: string, orderId: string) => void;
}

export const PagamentoFinalStep = ({ onComplete, onPixPaymentStart }: PagamentoFinalStepProps) => {
  useCheckoutStepTracker("pagamento");

  return (
    <div className="max-w-lg mx-auto">
      {/* Payment Form */}
      <PagamentoStep onComplete={onComplete} onPixPaymentStart={onPixPaymentStart} />
    </div>
  );
};
