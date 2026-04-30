import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const Privacidade = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 sm:py-12">
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-6">
            Política de Privacidade
          </h1>
          
          <p className="text-muted-foreground mb-8">
            Última atualização: Dezembro de 2025
          </p>
          
          <div className="prose prose-lg max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-display font-semibold text-primary mb-4">
                1. Informações que Coletamos
              </h2>
              <p className="text-muted-foreground mb-4">
                Coletamos informações que você nos fornece diretamente, como nome, e-mail, 
                endereço, telefone e dados de pagamento quando você realiza uma compra ou 
                se cadastra em nosso site.
              </p>
            </section>
            
            <section>
              <h2 className="text-2xl font-display font-semibold text-primary mb-4">
                2. Como Usamos suas Informações
              </h2>
              <p className="text-muted-foreground mb-4">
                Utilizamos suas informações para:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>Processar e entregar seus pedidos</li>
                <li>Enviar atualizações sobre seus pedidos</li>
                <li>Enviar comunicações de marketing (com seu consentimento)</li>
                <li>Melhorar nossos produtos e serviços</li>
                <li>Prevenir fraudes e garantir a segurança</li>
              </ul>
            </section>
            
            <section>
              <h2 className="text-2xl font-display font-semibold text-primary mb-4">
                3. Compartilhamento de Dados
              </h2>
              <p className="text-muted-foreground mb-4">
                Não vendemos suas informações pessoais. Compartilhamos dados apenas com:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>Parceiros de entrega para envio de pedidos</li>
                <li>Processadores de pagamento para transações seguras</li>
                <li>Autoridades quando exigido por lei</li>
              </ul>
            </section>
            
            <section>
              <h2 className="text-2xl font-display font-semibold text-primary mb-4">
                4. Seus Direitos
              </h2>
              <p className="text-muted-foreground mb-4">
                De acordo com a Lei Geral de Proteção de Dados (LGPD), você tem direito a:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>Acessar seus dados pessoais</li>
                <li>Corrigir dados incompletos ou desatualizados</li>
                <li>Solicitar a exclusão de seus dados</li>
                <li>Revogar o consentimento para marketing</li>
                <li>Solicitar portabilidade de dados</li>
              </ul>
            </section>
            
            <section>
              <h2 className="text-2xl font-display font-semibold text-primary mb-4">
                5. Segurança
              </h2>
              <p className="text-muted-foreground mb-4">
                Implementamos medidas de segurança técnicas e organizacionais para proteger 
                suas informações contra acesso não autorizado, alteração, divulgação ou destruição.
              </p>
            </section>
            
            <section>
              <h2 className="text-2xl font-display font-semibold text-primary mb-4">
                6. Cookies
              </h2>
              <p className="text-muted-foreground mb-4">
                Utilizamos cookies para melhorar sua experiência de navegação, lembrar suas 
                preferências e analisar o tráfego do site. Você pode gerenciar as preferências 
                de cookies através das configurações do seu navegador.
              </p>
            </section>
            
            <section>
              <h2 className="text-2xl font-display font-semibold text-primary mb-4">
                7. Contato
              </h2>
              <p className="text-muted-foreground mb-4">
                Para exercer seus direitos ou esclarecer dúvidas sobre nossa política de privacidade, 
                entre em contato:
              </p>
              <p className="text-muted-foreground">
                <strong>E-mail:</strong> privacidade@amale.com.br<br />
                <strong>Telefone:</strong> 0800 41 3011
              </p>
            </section>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Privacidade;