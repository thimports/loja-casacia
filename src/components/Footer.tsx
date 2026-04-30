import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import logoAmaleWhite from "@/assets/logo-casa-cia-rodape.png.png";
import paymentMethods from "@/assets/payment-methods.png";

const newsletterSchema = z.object({
  email: z.string().trim().email("e-mail inválido").max(255, "e-mail muito longo"),
});

interface FooterSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

const FooterSection = ({ title, children, defaultOpen = false }: FooterSectionProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-white/20">
      <button
        className="w-full py-4 flex items-center justify-between text-left"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-xs font-semibold uppercase tracking-wider text-white">{title}</span>
        <Plus 
          size={16} 
          className={`text-white transition-transform ${isOpen ? 'rotate-45' : ''}`} 
        />
      </button>
      {isOpen && (
        <div className="pb-4 animate-fade-in">
          {children}
        </div>
      )}
    </div>
  );
};

const PaymentBadges = () => (
  <div className="flex items-center">
    <img 
      src={paymentMethods} 
      alt="Formas de pagamento: Pix, Boleto, Visa, Mastercard, Hipercard, Cielo, American Express, Diners Club, Discover, Elo" 
      className="h-12 md:h-10 w-auto object-contain"
    />
  </div>
);


const NewsletterForm = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      newsletterSchema.parse({ email });
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "cadastro realizado!",
        description: `você receberá nossas novidades em ${email}`,
      });
      
      setEmail("");
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: "erro no cadastro",
          description: error.errors[0].message,
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Seu e-mail"
        className="w-full px-4 py-2.5 bg-transparent border border-white/40 text-white placeholder:text-white/60 text-sm focus:outline-none focus:border-white rounded-full"
        required
      />
      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-2.5 bg-transparent border border-white text-white text-xs font-semibold uppercase tracking-wider hover:bg-white/10 transition-colors disabled:opacity-50 rounded-full"
      >
        {isLoading ? "enviando..." : "Enviar"}
      </button>
    </form>
  );
};

export const Footer = () => {
  return (
    <footer className="bg-[#D19950] text-white">
      {/* Mobile Footer - Accordion style */}
      <div className="md:hidden px-4 py-6">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <img src={logoAmaleWhite} alt="CASA & CIA" className="h-[73px]" />
        </div>

        <FooterSection title="Atendimento ao Cliente">
          <ul className="space-y-2 text-sm text-white/80">
            <li>
              <span className="block">E-mail:</span>
              <a href="mailto:amale@suporte.com" className="hover:text-white transition-colors">
                amale@suporte.com
              </a>
            </li>
            <li>
              <span className="block">WhatsApp:</span>
              <a href="https://wa.me/5511993321451" className="hover:text-white transition-colors">
                +55 (11) 9 9332-1451
              </a>
            </li>
          </ul>
        </FooterSection>

        <FooterSection title="Informações Legais">
          <ul className="space-y-2 text-sm text-white/80">
            <li>Proposito Negocios Digitais LTDA</li>
            <li>R. Antônio Fernandes Leite, 816 - Jardim Santa Izabel</li>
            <li>Hortolândia - SP, 13185-230</li>
          </ul>
        </FooterSection>

        <FooterSection title="Menu do Rodapé">
          <ul className="space-y-2 text-sm text-white/80">
            <li>
              <Link to="/colecao" className="hover:text-white transition-colors">
                Busca
              </Link>
            </li>
          </ul>
        </FooterSection>

        {/* Newsletter - Always visible */}
        <div className="py-4 border-b border-white/20">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-2">
            Nossa Newsletter
          </h3>
          <p className="text-sm text-white/80 mb-4">
            Assine nossa newsletter e receba as melhores ofertas DE GRAÇA!
          </p>
          <NewsletterForm />
        </div>

        {/* Copyright */}
        <div className="py-4 border-b border-white/20 text-center">
          <p className="text-xs text-white/80">© CASA & CIA</p>
          <p className="text-xs text-white/80">57.384.424/0001-14</p>
          <p className="text-xs text-white/80">R. Antônio Fernandes Leite, 816 - Jardim Santa Izabel, Hortolândia - SP, 13185-230</p>
        </div>

        {/* Payment Methods */}
        <div className="py-4 border-b border-white/20 text-center">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
            Formas de Pagamento
          </h3>
          <div className="flex justify-center">
            <PaymentBadges />
          </div>
        </div>

      </div>

      {/* Desktop Footer */}
      <div className="hidden md:block">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-4 gap-8">
            {/* Column 1 - Logo + Atendimento */}
            <div>
              <img src={logoAmaleWhite} alt="CASA & CIA" className="h-[73px] mb-6" />
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-4">
                Atendimento ao Cliente
              </h3>
              <ul className="space-y-2 text-sm text-white/80">
                <li>
                  <span className="block text-white/60">E-mail:</span>
                  <a href="mailto:amale@suporte.com" className="hover:text-white transition-colors">
                    amale@suporte.com
                  </a>
                </li>
                <li>
                  <span className="block text-white/60">WhatsApp:</span>
                  <a href="https://wa.me/5511993321451" className="hover:text-white transition-colors">
                    +55 (11) 9 9332-1451
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 2 - Informações Legais */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-4">
                Informações Legais
              </h3>
              <ul className="space-y-2 text-sm text-white/80">
                <li>Proposito Negocios Digitais LTDA</li>
                <li>R. Antônio Fernandes Leite, 816 - Jardim Santa Izabel</li>
                <li>Hortolândia - SP, 13185-230</li>
              </ul>
            </div>

            {/* Column 3 - Menu do Rodapé */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-4">
                Menu do Rodapé
              </h3>
              <ul className="space-y-2 text-sm text-white/80">
                <li>
                  <Link to="/colecao" className="hover:text-white transition-colors">
                    Busca
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4 - Newsletter */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-4">
                Nossa Newsletter
              </h3>
              <p className="text-sm text-white/80 mb-4">
                Assine nossa newsletter e receba as melhores ofertas DE GRAÇA!
              </p>
              <NewsletterForm />
            </div>
          </div>

          {/* Bottom Section */}
          <div className="mt-10 pt-6 border-t border-white/20 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-xs text-white/80">
              <p>© CASA & CIA | 57.384.424/0001-14</p>
              <p>R. Antônio Fernandes Leite, 816 - Jardim Santa Izabel, Hortolândia - SP, 13185-230</p>
            </div>
            <PaymentBadges />
          </div>
        </div>
      </div>
    </footer>
  );
};
