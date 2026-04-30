import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RefreshCw, Package, CheckCircle, AlertCircle } from "lucide-react";

const Trocas = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 sm:py-12">
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-6">
            Política de Trocas e Devoluções
          </h1>
          
          <p className="text-muted-foreground mb-8 max-w-3xl">
            Sua satisfação é nossa prioridade. Confira abaixo como funcionam nossas políticas de troca e devolução.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="bg-card rounded-lg p-6 border border-border">
              <RefreshCw size={40} className="text-primary mb-4" />
              <h2 className="text-xl font-semibold text-foreground mb-4">Troca Grátis</h2>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-primary mt-0.5 flex-shrink-0" />
                  <span>Prazo de até 30 dias após o recebimento</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-primary mt-0.5 flex-shrink-0" />
                  <span>Produto deve estar lacrado e com embalagem original</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-primary mt-0.5 flex-shrink-0" />
                  <span>Frete de troca por conta da Farm Rio</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-card rounded-lg p-6 border border-border">
              <Package size={40} className="text-primary mb-4" />
              <h2 className="text-xl font-semibold text-foreground mb-4">Devolução</h2>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-primary mt-0.5 flex-shrink-0" />
                  <span>Direito de arrependimento em até 7 dias</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-primary mt-0.5 flex-shrink-0" />
                  <span>Reembolso integral do valor pago</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-primary mt-0.5 flex-shrink-0" />
                  <span>Estorno em até 10 dias úteis</span>
                </li>
              </ul>
            </div>
          </div>
          
          <section className="mb-8">
            <h2 className="text-2xl font-display font-semibold text-primary mb-6">
              Como solicitar uma troca?
            </h2>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold flex-shrink-0">1</span>
                <div>
                  <h3 className="font-semibold text-foreground">Entre em contato</h3>
                  <p className="text-sm text-muted-foreground">Ligue para 0800 41 3011 ou envie e-mail para sac@farmrio.com.br</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold flex-shrink-0">2</span>
                <div>
                  <h3 className="font-semibold text-foreground">Informe os dados</h3>
                  <p className="text-sm text-muted-foreground">Número do pedido, produto e motivo da troca</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold flex-shrink-0">3</span>
                <div>
                  <h3 className="font-semibold text-foreground">Envie o produto</h3>
                  <p className="text-sm text-muted-foreground">Você receberá uma etiqueta de postagem gratuita</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold flex-shrink-0">4</span>
                <div>
                  <h3 className="font-semibold text-foreground">Receba o novo produto</h3>
                  <p className="text-sm text-muted-foreground">Após recebermos o produto, enviaremos o novo em até 5 dias úteis</p>
                </div>
              </div>
            </div>
          </section>
          
          <div className="bg-muted rounded-lg p-6 flex items-start gap-4">
            <AlertCircle size={24} className="text-primary flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-foreground mb-2">Importante</h3>
              <p className="text-sm text-muted-foreground">
                Produtos de uso pessoal que foram abertos ou utilizados não podem ser trocados por questões de higiene e segurança.
              </p>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Trocas;