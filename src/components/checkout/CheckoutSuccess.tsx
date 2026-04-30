import { CheckCircle2, Package, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface CheckoutSuccessProps {
  orderId: string;
}

export const CheckoutSuccess = ({ orderId }: CheckoutSuccessProps) => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center max-w-md mx-auto px-4">
        {/* Ícone de sucesso */}
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
          <CheckCircle2 className="w-12 h-12 text-primary" />
        </div>

        {/* Título */}
        <h1 className="text-2xl font-bold text-foreground mb-2">
          Pedido realizado com sucesso!
        </h1>

        {/* Subtítulo */}
        <p className="text-muted-foreground mb-6">
          Obrigado pela sua compra. Você receberá um e-mail com os detalhes do pedido.
        </p>

        {/* Número do pedido */}
        <div className="bg-muted/50 rounded-lg p-4 mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Package className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Número do pedido</span>
          </div>
          <p className="text-lg font-bold text-foreground font-mono">{orderId}</p>
        </div>

        {/* Botão voltar */}
        <Link to="/">
          <Button className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
            Voltar para a loja
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </Link>

        {/* Link para continuar comprando */}
        <Link
          to="/colecao"
          className="block mt-4 text-sm text-primary hover:underline"
        >
          Continuar comprando
        </Link>
      </div>
    </div>
  );
};
