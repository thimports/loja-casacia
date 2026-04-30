import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HeroBanner } from "@/components/HeroBanner";

import { OffersSection, CollectionGrid, FeaturedCollection } from "@/components/home";
import { useStoreProducts } from "@/hooks/useStoreProducts";
import { Link } from "react-router-dom";
import { ChevronRight, CreditCard, Truck, Headphones, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

const benefits = [
  {
    icon: CreditCard,
    title: "Compra Segura",
    description: "Ambiente seguro para pagamentos online"
  },
  {
    icon: Truck,
    title: "Frete Grátis",
    description: "Envio rápido e acompanhado com código de rastreio"
  },
  {
    icon: Headphones,
    title: "Suporte Profissional",
    description: "Equipe de suporte de extrema qualidade a semana toda"
  },
  {
    icon: RotateCcw,
    title: "Satisfação ou Reembolso",
    description: "Caso haja algo, devolvemos seu dinheiro com velocidade"
  }
];

const BenefitsSection = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % benefits.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-8 md:py-10 border-t border-border bg-white">
      <div className="container mx-auto px-4">
        {/* Mobile Carousel */}
        <div className="md:hidden relative overflow-hidden">
          <div 
            className="flex transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div key={index} className="w-full flex-shrink-0 flex items-center justify-center gap-3 px-4">
                  <div className="flex-shrink-0">
                    <Icon className="w-8 h-8 text-[#D19950]" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground mb-1">{benefit.title}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          {/* Dots indicator */}
          <div className="flex justify-center gap-2 mt-4">
            {benefits.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentIndex ? 'bg-[#D19950]' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Desktop Grid */}
        <div className="hidden md:grid md:grid-cols-4 gap-8">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <div key={index} className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <Icon className="w-8 h-8 text-[#D19950]" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground mb-1">{benefit.title}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const Index = () => {
  const { products, offerProducts, gardenProducts, kitchenProducts, isLoading } = useStoreProducts();

  // Fallback: if no products match filters, use all available
  const offersToShow = offerProducts.length > 0 ? offerProducts : products.slice(0, 6);
  const gardenToShow = gardenProducts.length > 0 ? gardenProducts : products.slice(0, 10);
  const kitchenToShow = kitchenProducts.length > 0 ? kitchenProducts : products.slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        <HeroBanner />

        {/* Banner Strip - Promo */}
        <section className="py-3 bg-[#D19950]">
          <div className="flex items-center justify-center gap-6 px-4">
            <Link to="/colecao" className="text-[10px] text-background uppercase tracking-[0.15em] font-medium">
              frete grátis brasil
            </Link>
            <span className="w-px h-3 bg-background/30" />
            <Link to="/colecao" className="text-[10px] text-background uppercase tracking-[0.15em] font-medium">
              até 5x sem juros
            </Link>
          </div>
        </section>

        {/* Products Sections */}
        {isLoading ? (
          <section className="py-16 px-4">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-foreground border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">Carregando produtos...</p>
            </div>
          </section>
        ) : products.length > 0 ? (
          <>
            {/* Seção 1 - Ofertas da Semana (Cards Horizontais) */}
            <OffersSection 
              products={offersToShow}
              title="Ofertas da Semana"
            />

            {/* Seção 2 - Acessórios de Jardim (Grid Vertical) */}
            <CollectionGrid 
              products={gardenToShow}
              title="Acessórios de Jardim"
              href="/colecao"
            />

            {/* Seção 3 - Cozinha com Banner */}
            <FeaturedCollection 
              products={kitchenToShow}
              title="Acessórios para sua Cozinha"
              subtitle="Utensílios com design e qualidade"
              href="/colecao"
            />
          </>
        ) : (
          <section className="py-16 px-4">
            <div className="text-center max-w-md mx-auto">
              <h2 className="text-xl font-serif font-medium text-foreground mb-4">
                Em breve
              </h2>
              <p className="text-muted-foreground text-sm mb-6">
                Estamos preparando nosso catálogo de produtos. Volte em breve para conferir as novidades!
              </p>
              <Link 
                to="/sobre"
                className="inline-flex items-center gap-2 px-6 py-3 border border-foreground text-foreground text-[10px] font-semibold uppercase tracking-[0.15em] rounded-full hover:bg-foreground hover:text-background transition-colors"
              >
                Sobre a Amalê
                <ChevronRight size={14} />
              </Link>
            </div>
          </section>
        )}

        {/* Benefits Strip */}
        <BenefitsSection />

      </main>

      
      <Footer />
    </div>
  );
};

export default Index;
