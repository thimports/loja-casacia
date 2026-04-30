import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Phone, Mail, Clock } from "lucide-react";

const Atendimento = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 sm:py-12">
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-6">
            Atendimento ao Cliente
          </h1>
          
          <p className="text-muted-foreground mb-8 max-w-3xl">
            Estamos aqui para ajudar! Entre em contato conosco através dos canais abaixo.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="bg-card rounded-lg p-6 text-center border border-border">
              <Phone size={40} className="mx-auto text-primary mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Telefone</h3>
              <p className="text-sm text-muted-foreground mb-2">Central de Atendimento</p>
              <p className="text-primary font-semibold">0800 41 3011</p>
            </div>
            
            <div className="bg-card rounded-lg p-6 text-center border border-border">
              <Mail size={40} className="mx-auto text-primary mb-4" />
              <h3 className="font-semibold text-foreground mb-2">E-mail</h3>
              <p className="text-sm text-muted-foreground mb-2">Envie sua mensagem</p>
              <p className="text-primary font-semibold">sac@farmrio.com.br</p>
            </div>
            
            <div className="bg-card rounded-lg p-6 text-center border border-border">
              <Clock size={40} className="mx-auto text-primary mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Horário</h3>
              <p className="text-sm text-muted-foreground mb-2">Seg a Sex: 8h-20h</p>
              <p className="text-primary font-semibold">Sáb: 8h-14h</p>
            </div>
          </div>
          
          <section>
            <h2 className="text-2xl font-display font-semibold text-primary mb-6">
              Perguntas Frequentes
            </h2>
            <div className="space-y-4">
              <div className="bg-card rounded-lg p-6 border border-border">
                <h3 className="font-semibold text-foreground mb-2">Como rastrear meu pedido?</h3>
                <p className="text-sm text-muted-foreground">
                  Você pode rastrear seu pedido através do link enviado por e-mail ou acessando sua conta no site.
                </p>
              </div>
              <div className="bg-card rounded-lg p-6 border border-border">
                <h3 className="font-semibold text-foreground mb-2">Qual o prazo de entrega?</h3>
                <p className="text-sm text-muted-foreground">
                  O prazo varia de acordo com a região. Geralmente entre 3 a 10 dias úteis após a confirmação do pagamento.
                </p>
              </div>
              <div className="bg-card rounded-lg p-6 border border-border">
                <h3 className="font-semibold text-foreground mb-2">Posso alterar meu pedido?</h3>
                <p className="text-sm text-muted-foreground">
                  Alterações podem ser feitas em até 2 horas após a confirmação do pedido, entrando em contato com nossa central.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Atendimento;