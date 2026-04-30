import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MapPin, Clock, Phone } from "lucide-react";

const lojas = [
  {
    nome: "Amalê - Shopping Curitiba",
    endereco: "Av. Brigadeiro Franco, 2300 - Centro, Curitiba - PR",
    telefone: "(41) 3333-1234",
    horario: "Seg-Sab: 10h-22h | Dom: 14h-20h"
  },
  {
    nome: "Amalê - Shopping Morumbi",
    endereco: "Av. Roque Petroni Júnior, 1089 - Morumbi, São Paulo - SP",
    telefone: "(11) 5555-4321",
    horario: "Seg-Sab: 10h-22h | Dom: 14h-20h"
  },
  {
    nome: "Amalê - Shopping RioSul",
    endereco: "Rua Lauro Müller, 116 - Botafogo, Rio de Janeiro - RJ",
    telefone: "(21) 2222-5678",
    horario: "Seg-Sab: 10h-22h | Dom: 13h-21h"
  },
  {
    nome: "Amalê - Shopping Barra",
    endereco: "Av. das Américas, 4666 - Barra da Tijuca, Rio de Janeiro - RJ",
    telefone: "(21) 3333-8765",
    horario: "Seg-Sab: 10h-22h | Dom: 13h-21h"
  },
  {
    nome: "Amalê - Shopping Recife",
    endereco: "R. Padre Carapuceiro, 777 - Boa Viagem, Recife - PE",
    telefone: "(81) 4444-2345",
    horario: "Seg-Sab: 10h-22h | Dom: 12h-21h"
  },
  {
    nome: "Amalê - Shopping Salvador",
    endereco: "Av. Tancredo Neves, 2915 - Caminho das Árvores, Salvador - BA",
    telefone: "(71) 5555-6789",
    horario: "Seg-Sab: 9h-22h | Dom: 12h-21h"
  }
];

const NossasLojas = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 sm:py-12">
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-6">
            Nossas Lojas
          </h1>
          
          <p className="text-muted-foreground mb-8">
            Encontre a loja Amalê mais próxima de você. Estamos presentes em todo o Brasil 
            com diversas lojas para melhor atendê-lo.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lojas.map((loja, index) => (
              <div key={index} className="bg-card rounded-lg p-6 shadow-sm border border-border">
                <h3 className="text-lg font-semibold text-foreground mb-4">{loja.nome}</h3>
                
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin size={18} className="text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-muted-foreground">{loja.endereco}</span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Phone size={18} className="text-primary flex-shrink-0" />
                    <span className="text-sm text-muted-foreground">{loja.telefone}</span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Clock size={18} className="text-primary flex-shrink-0" />
                    <span className="text-sm text-muted-foreground">{loja.horario}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default NossasLojas;
