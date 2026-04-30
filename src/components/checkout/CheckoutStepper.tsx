import { Check, User, Truck, CreditCard, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckoutStepperProps {
  currentStep: number;
}

interface Step {
  id: number;
  label: string;
  icon: LucideIcon;
}

const steps: Step[] = [
  { id: 1, label: "Dados", icon: User },
  { id: 2, label: "Entrega", icon: Truck },
  { id: 3, label: "Pagamento", icon: CreditCard },
];

export const CheckoutStepper = ({ currentStep }: CheckoutStepperProps) => {
  return (
    <div className="w-full py-1.5 px-3 bg-gradient-to-b from-muted/50 to-muted/20 border-b border-border/40">
      <div className="flex items-center justify-center max-w-xs mx-auto">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;
          const Icon = step.icon;

          return (
            <div key={step.id} className="flex items-center">
              {/* Step circle with icon */}
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300",
                    isCompleted && "bg-accent text-accent-foreground",
                    isActive && "bg-foreground text-background shadow-sm ring-1 ring-foreground/20 ring-offset-1 ring-offset-background",
                    !isCompleted && !isActive && "bg-muted text-muted-foreground border border-border"
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-3 h-3" strokeWidth={2.5} />
                  ) : (
                    <Icon className="w-3 h-3" strokeWidth={isActive ? 2.5 : 2} />
                  )}
                </div>
                <span
                  className={cn(
                    "mt-1 text-[9px] font-medium transition-colors",
                    isCompleted && "text-accent",
                    isActive && "text-foreground font-semibold",
                    !isCompleted && !isActive && "text-muted-foreground"
                  )}
                >
                  {step.label}
                </span>
              </div>

              {/* Connector line between steps */}
              {index < steps.length - 1 && (
                <div className="flex items-center h-7 mx-3">
                  <div
                    className={cn(
                      "w-8 h-px rounded-full transition-all duration-300",
                      currentStep > step.id 
                        ? "bg-accent" 
                        : "bg-border"
                    )}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
