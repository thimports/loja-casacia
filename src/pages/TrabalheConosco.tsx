import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Briefcase, Users, Heart, Sparkles } from "lucide-react";

const beneficios = [
  {
    icon: Heart,
    titulo: "Plano de Saúde",
    descricao: "Cobertura completa para você e sua família"
  },
  {
    icon: Sparkles,
    titulo: "Descontos em Produtos",
    descricao: "Até 40% de desconto em todos os produtos Farm Rio"
  },
  {
    icon: Users,
    titulo: "Ambiente Colaborativo",
    descricao: "Equipe diversa e inclusiva que valoriza cada pessoa"
  },
  {
    icon: Briefcase,
    titulo: "Plano de Carreira",
    descricao: "Oportunidades de crescimento e desenvolvimento profissional"
  }
];

const vagas = [
  {
    titulo: "Consultor(a) de Vendas",
    local: "Diversas localidades",
    tipo: "CLT - Tempo Integral"
  },
  {
    titulo: "Gerente de Loja",
    local: "São Paulo, SP",
    tipo: "CLT - Tempo Integral"
  }
];

const TrabalheConosco = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 sm:py-12">
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-6">
            Trabalhe Conosco
          </h1>
          
          <p className="text-muted-foreground mb-8 max-w-3xl">
            Faça parte de uma das maiores marcas de moda do Brasil. Na Farm Rio, 
            valorizamos pessoas que amam o que fazem e querem transformar vidas através da moda.
          </p>
          
          <section className="mb-12">
            <h2 className="text-2xl font-display font-semibold text-primary mb-6">
              Nossos Benefícios
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {beneficios.map((beneficio, index) => (
                <div key={index} className="bg-card rounded-lg p-6 text-center border border-border">
                  <beneficio.icon size={40} className="mx-auto text-primary mb-4" />
                  <h3 className="font-semibold text-foreground mb-2">{beneficio.titulo}</h3>
                  <p className="text-sm text-muted-foreground">{beneficio.descricao}</p>
                </div>
              ))}
            </div>
          </section>
          
          <section>
            <h2 className="text-2xl font-display font-semibold text-primary mb-6">
              Vagas Abertas
            </h2>
            <div className="space-y-4">
              {vagas.map((vaga, index) => (
                <div key={index} className="bg-card rounded-lg p-6 border border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-foreground">{vaga.titulo}</h3>
                    <p className="text-sm text-muted-foreground">{vaga.local} • {vaga.tipo}</p>
                  </div>
                  <button className="px-6 py-2 bg-primary text-primary-foreground font-semibold rounded-full hover:opacity-90 transition-opacity text-sm">
                    Candidatar-se
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default TrabalheConosco;