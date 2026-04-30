import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const SobreAmale = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 sm:py-12">
          <h1 className="text-3xl sm:text-4xl font-serif font-medium text-foreground mb-6">
            Sobre a Amalê
          </h1>
          
          <div className="prose prose-lg max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-serif font-medium text-foreground mb-4">
                Nossa História
              </h2>
              <p className="text-muted-foreground mb-4">
                A Amalê nasceu com o propósito de trazer utensílios de qualidade 
                e design para o dia a dia. Acreditamos que os objetos que usamos 
                em nossa casa podem transformar a experiência do cotidiano.
              </p>
              <p className="text-muted-foreground mb-4">
                Selecionamos cuidadosamente cada produto para oferecer 
                funcionalidade, durabilidade e estética em um só lugar.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-2xl font-serif font-medium text-foreground mb-4">
                Nossa Missão
              </h2>
              <p className="text-muted-foreground mb-4">
                Oferecer utensílios que combinam qualidade, praticidade e design, 
                tornando o dia a dia mais prático e agradável.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-2xl font-serif font-medium text-foreground mb-4">
                Nossos Valores
              </h2>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>Qualidade em cada detalhe</li>
                <li>Design funcional e elegante</li>
                <li>Atendimento personalizado</li>
                <li>Compromisso com a satisfação do cliente</li>
                <li>Produtos selecionados com cuidado</li>
              </ul>
            </section>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default SobreAmale;
