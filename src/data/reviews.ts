export interface Review {
  id: string;
  productId: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  comment: string;
  image?: string; // Campo opcional para imagem da avaliação
}

// Helper to generate random rating between 4.5 and 5.0
const generateRating = (): number => {
  const ratings = [4.5, 4.5, 4.5, 5, 5, 5, 5, 5, 5, 5];
  return ratings[Math.floor(Math.random() * ratings.length)];
};

export const reviews: Review[] = [
  // Macaquinho Estampado Domitila - 353021 (10 reviews)
  { id: "dom1", productId: "353021", author: "Carolina M.", location: "São Paulo, SP", rating: 5, date: "20/12/2025", comment: "O macaquinho é simplesmente lindo! A estampa tropical é ainda mais bonita ao vivo. Recebi muitos elogios quando usei na praia." },
  { id: "dom2", productId: "353021", author: "Fernanda S.", location: "Rio de Janeiro, RJ", rating: 5, date: "18/12/2025", comment: "Perfeito para o verão! O tecido é leve e não amassa. Comprei PP e ficou ideal, visto 36." },
  { id: "dom3", productId: "353021", author: "Amanda R.", location: "Belo Horizonte, MG", rating: 4.5, date: "15/12/2025", comment: "Amei a modelagem! Único ponto é que é um pouco curto para quem é mais alta (tenho 1,75m), mas ainda assim vale cada centavo." },
  { id: "dom4", productId: "353021", author: "Juliana P.", location: "Florianópolis, SC", rating: 5, date: "12/12/2025", comment: "Segunda peça que compro desse modelo. O caimento é perfeito e as cores são vibrantes. Farm Rio nunca decepciona!" },
  { id: "dom5", productId: "353021", author: "Beatriz L.", location: "Salvador, BA", rating: 5, date: "10/12/2025", comment: "Muito confortável! Usei o dia inteiro em um passeio e não incomodou em nada. A estampa é exclusiva e diferenciada." },
  { id: "dom6", productId: "353021", author: "Mariana C.", location: "Curitiba, PR", rating: 4.5, date: "08/12/2025", comment: "A qualidade do acabamento é impecável. As costuras são perfeitas e o tecido tem um toque macio. Recomendo!" },
  { id: "dom7", productId: "353021", author: "Gabriela F.", location: "Recife, PE", rating: 5, date: "05/12/2025", comment: "Chegou super rápido e bem embalado. O macaquinho veio melhor que nas fotos, cores lindas e vibrantes." },
  { id: "dom8", productId: "353021", author: "Isabela N.", location: "Porto Alegre, RS", rating: 5, date: "03/12/2025", comment: "Comprei para usar no réveillon e foi um sucesso! Todos perguntaram onde comprei. Vale muito o investimento." },
  { id: "dom9", productId: "353021", author: "Letícia A.", location: "Brasília, DF", rating: 4.5, date: "01/12/2025", comment: "Peça versátil que dá para usar em várias ocasiões. Tanto na praia quanto em um almoço mais arrumado." },
  { id: "dom10", productId: "353021", author: "Rafaela T.", location: "Vitória, ES", rating: 5, date: "28/11/2025", comment: "A estampa Domitila é linda demais! O macaquinho valoriza muito o corpo. Estou apaixonada." },

  // Vestido Tule Floral Lena - 352184 (9 reviews)
  { id: "lena1", productId: "352184", author: "Camila B.", location: "São Paulo, SP", rating: 5, date: "20/12/2025", comment: "O vestido de tule é um sonho! As flores parecem flutuar no tecido. Perfeito para festas e eventos especiais." },
  { id: "lena2", productId: "352184", author: "Patrícia M.", location: "Rio de Janeiro, RJ", rating: 5, date: "18/12/2025", comment: "Me senti uma princesa! O caimento do tule é lindo e a transparência com o forro cria um efeito romântico." },
  { id: "lena3", productId: "352184", author: "Renata C.", location: "Curitiba, PR", rating: 4.5, date: "16/12/2025", comment: "Usei no casamento da minha irmã e recebi muitos elogios. O vestido é delicado e feminino." },
  { id: "lena4", productId: "352184", author: "Daniela F.", location: "Belo Horizonte, MG", rating: 5, date: "14/12/2025", comment: "Qualidade excepcional! O tule é macio e não arranha. As flores bordadas são detalhadas e lindas." },
  { id: "lena5", productId: "352184", author: "Larissa S.", location: "Salvador, BA", rating: 5, date: "12/12/2025", comment: "Vale cada centavo! O vestido transforma qualquer look em algo especial. Já quero mais cores." },
  { id: "lena6", productId: "352184", author: "Vanessa P.", location: "Fortaleza, CE", rating: 4.5, date: "10/12/2025", comment: "O comprimento ficou perfeito (tenho 1,65m). O vestido é romântico e muito feminino." },
  { id: "lena7", productId: "352184", author: "Priscila R.", location: "Recife, PE", rating: 5, date: "08/12/2025", comment: "Peça sofisticada e elegante. O bordado floral é de alta qualidade. Recomendo para ocasiões especiais." },
  { id: "lena8", productId: "352184", author: "Tatiana L.", location: "Porto Alegre, RS", rating: 5, date: "06/12/2025", comment: "Simplesmente apaixonada! O vestido é leve, confortável e muito bonito. Já está na minha lista de favoritos." },
  { id: "lena9", productId: "352184", author: "Adriana G.", location: "Brasília, DF", rating: 5, date: "04/12/2025", comment: "O vestido Lena é uma obra de arte! As flores de tule criam um efeito 3D incrível." },

  // Vestido Paisagem Tropical - 351167 (8 reviews)
  { id: "trop1", productId: "351167", author: "Marina V.", location: "Rio de Janeiro, RJ", rating: 5, date: "19/12/2025", comment: "A estampa tropical é deslumbrante! Parece uma pintura. O vestido é perfeito para o verão carioca." },
  { id: "trop2", productId: "351167", author: "Bianca A.", location: "São Paulo, SP", rating: 5, date: "17/12/2025", comment: "Comprei para usar em Trancoso e foi sucesso absoluto! As cores são vibrantes e alegres." },
  { id: "trop3", productId: "351167", author: "Aline M.", location: "Florianópolis, SC", rating: 4.5, date: "15/12/2025", comment: "O tecido é leve e fresco, ideal para dias quentes. A estampa é exclusiva e muito bonita." },
  { id: "trop4", productId: "351167", author: "Juliana K.", location: "Salvador, BA", rating: 5, date: "13/12/2025", comment: "Me apaixonei pela estampa! O vestido é confortável e versátil. Dá para usar de dia e à noite." },
  { id: "trop5", productId: "351167", author: "Carla H.", location: "Recife, PE", rating: 5, date: "11/12/2025", comment: "A modelagem é perfeita! Valoriza o corpo sem marcar. Tecido de qualidade e cores que não desbotam." },
  { id: "trop6", productId: "351167", author: "Roberta S.", location: "Fortaleza, CE", rating: 4.5, date: "09/12/2025", comment: "Vestido lindo para o verão! A estampa paisagem tropical traz muita alegria. Amei!" },
  { id: "trop7", productId: "351167", author: "Natália C.", location: "Natal, RN", rating: 5, date: "07/12/2025", comment: "Perfeito! O vestido é tudo que eu esperava. Qualidade Farm Rio sempre impecável." },
  { id: "trop8", productId: "351167", author: "Fernanda B.", location: "Maceió, AL", rating: 5, date: "05/12/2025", comment: "A estampa é ainda mais linda ao vivo! Recebi muitos elogios. Super recomendo." },

  // Vestido Cropped Bicolor Preto - 352417 (10 reviews)
  { id: "bic1", productId: "352417", author: "Lívia R.", location: "São Paulo, SP", rating: 5, date: "20/12/2025", comment: "O design bicolor é moderno e sofisticado! O cropped com a saia cria um efeito de duas peças muito elegante." },
  { id: "bic2", productId: "352417", author: "Paula N.", location: "Rio de Janeiro, RJ", rating: 5, date: "18/12/2025", comment: "Perfeito para eventos! A combinação preto e bege é clássica e atemporal. Qualidade excelente." },
  { id: "bic3", productId: "352417", author: "Giovanna M.", location: "Curitiba, PR", rating: 4.5, date: "16/12/2025", comment: "O vestido tem um caimento incrível! Me senti muito elegante. Vale o investimento." },
  { id: "bic4", productId: "352417", author: "Helena S.", location: "Belo Horizonte, MG", rating: 5, date: "14/12/2025", comment: "Usei em um jantar importante e foi um sucesso! O corte é impecável e muito favorecedor." },
  { id: "bic5", productId: "352417", author: "Luciana P.", location: "Porto Alegre, RS", rating: 5, date: "12/12/2025", comment: "A qualidade do tecido é premium! Não amassa e tem um caimento fluido. Amei!" },
  { id: "bic6", productId: "352417", author: "Renata F.", location: "Brasília, DF", rating: 4.5, date: "10/12/2025", comment: "Design diferenciado que não encontro em outras marcas. O recorte cropped é moderno e elegante." },
  { id: "bic7", productId: "352417", author: "Mariana L.", location: "Salvador, BA", rating: 5, date: "08/12/2025", comment: "Vestido versátil que funciona para várias ocasiões. A costura e acabamento são perfeitos." },
  { id: "bic8", productId: "352417", author: "Beatriz C.", location: "Recife, PE", rating: 5, date: "06/12/2025", comment: "Me surpreendeu positivamente! O vestido é ainda mais bonito ao vivo. Cores e corte impecáveis." },
  { id: "bic9", productId: "352417", author: "Daniela A.", location: "Florianópolis, SC", rating: 5, date: "04/12/2025", comment: "Peça elegante e sofisticada. Perfeita para quem busca algo diferente e com qualidade." },
  { id: "bic10", productId: "352417", author: "Amanda G.", location: "Vitória, ES", rating: 4.5, date: "02/12/2025", comment: "O bicolor preto é lindo! Combina com tudo e é muito elegante. Recomendo!" },

  // Vestido Cropped Bicolor Vermelho - 352417-07431 (9 reviews)
  { id: "bicv1", productId: "352417-07431", author: "Isabela R.", location: "São Paulo, SP", rating: 5, date: "20/12/2025", comment: "O vermelho é vibrante e lindo! Me senti poderosa usando. Perfeito para festas de fim de ano." },
  { id: "bicv2", productId: "352417-07431", author: "Letícia M.", location: "Rio de Janeiro, RJ", rating: 5, date: "18/12/2025", comment: "A versão vermelha é ainda mais impactante! O corte valoriza muito o corpo." },
  { id: "bicv3", productId: "352417-07431", author: "Carolina S.", location: "Belo Horizonte, MG", rating: 4.5, date: "16/12/2025", comment: "Vestido perfeito para o Natal! O vermelho é intenso e sofisticado. Amei a modelagem." },
  { id: "bicv4", productId: "352417-07431", author: "Juliana F.", location: "Curitiba, PR", rating: 5, date: "14/12/2025", comment: "A combinação do vermelho com o corte bicolor é única! Recebi muitos elogios." },
  { id: "bicv5", productId: "352417-07431", author: "Fernanda C.", location: "Porto Alegre, RS", rating: 5, date: "12/12/2025", comment: "Qualidade impecável! O tecido é macio e o caimento é perfeito. Vale cada centavo." },
  { id: "bicv6", productId: "352417-07431", author: "Mariana A.", location: "Salvador, BA", rating: 5, date: "10/12/2025", comment: "O vestido é um arraso! Perfeito para quem quer se destacar com elegância." },
  { id: "bicv7", productId: "352417-07431", author: "Patrícia L.", location: "Fortaleza, CE", rating: 4.5, date: "08/12/2025", comment: "Lindo demais! O vermelho é vivo e alegre. Ideal para festas e eventos especiais." },
  { id: "bicv8", productId: "352417-07431", author: "Camila G.", location: "Brasília, DF", rating: 5, date: "06/12/2025", comment: "Não tenho palavras para descrever como amei! O vestido é perfeito em todos os detalhes." },
  { id: "bicv9", productId: "352417-07431", author: "Bianca N.", location: "Recife, PE", rating: 5, date: "04/12/2025", comment: "A cor vermelha é exatamente como nas fotos! Vestido elegante e moderno." },

  // Vestido Midi Jacquard Concha - 352425 (11 reviews)
  { id: "con1", productId: "352425", author: "Rafaela S.", location: "São Paulo, SP", rating: 5, date: "20/12/2025", comment: "O tecido jacquard com estampa de conchas é único! A textura é incrível e o vestido é muito elegante." },
  { id: "con2", productId: "352425", author: "Gabriela M.", location: "Rio de Janeiro, RJ", rating: 5, date: "18/12/2025", comment: "Vestido perfeito para almoços e eventos de dia! O comprimento midi é ideal e muito chique." },
  { id: "con3", productId: "352425", author: "Amanda C.", location: "Florianópolis, SC", rating: 4.5, date: "16/12/2025", comment: "A estampa de conchas é delicada e sofisticada. O jacquard dá um toque premium à peça." },
  { id: "con4", productId: "352425", author: "Daniela R.", location: "Curitiba, PR", rating: 5, date: "14/12/2025", comment: "Me apaixonei pela textura do tecido! O vestido é confortável e muito bonito." },
  { id: "con5", productId: "352425", author: "Beatriz F.", location: "Salvador, BA", rating: 5, date: "12/12/2025", comment: "O detalhe das conchas em relevo é incrível! Nunca vi nada igual. Qualidade excepcional." },
  { id: "con6", productId: "352425", author: "Mariana P.", location: "Belo Horizonte, MG", rating: 4.5, date: "10/12/2025", comment: "Vestido elegante e diferenciado. O jacquard é de qualidade superior. Recomendo muito!" },
  { id: "con7", productId: "352425", author: "Isabela L.", location: "Porto Alegre, RS", rating: 5, date: "08/12/2025", comment: "Comprei para um evento e foi sucesso! O vestido é sofisticado e atemporal." },
  { id: "con8", productId: "352425", author: "Carolina G.", location: "Recife, PE", rating: 5, date: "06/12/2025", comment: "A modelagem valoriza o corpo de forma elegante. O tecido estruturado é perfeito." },
  { id: "con9", productId: "352425", author: "Letícia A.", location: "Brasília, DF", rating: 5, date: "04/12/2025", comment: "O vestido Concha é uma joia! As conchas em alto relevo são um detalhe luxuoso." },
  { id: "con10", productId: "352425", author: "Fernanda N.", location: "Natal, RN", rating: 4.5, date: "02/12/2025", comment: "Peça diferenciada e única. O acabamento é impecável como sempre na Farm Rio." },
  { id: "con11", productId: "352425", author: "Juliana S.", location: "Vitória, ES", rating: 5, date: "30/11/2025", comment: "Amei! O vestido midi é perfeito para o trabalho e eventos. Muito elegante." },

  // Vestido Frente Única Cetim Vermelho - 350683 (8 reviews)
  { id: "cet1", productId: "350683", author: "Lívia M.", location: "São Paulo, SP", rating: 5, date: "19/12/2025", comment: "O cetim vermelho é luxuoso! O brilho do tecido é discreto e elegante. Vestido perfeito para festas." },
  { id: "cet2", productId: "350683", author: "Paula R.", location: "Rio de Janeiro, RJ", rating: 5, date: "17/12/2025", comment: "A modelagem frente única é sensual e sofisticada. Me senti linda usando!" },
  { id: "cet3", productId: "350683", author: "Giovanna S.", location: "Belo Horizonte, MG", rating: 4.5, date: "15/12/2025", comment: "O caimento do cetim é perfeito! Tecido de qualidade que não marca." },
  { id: "cet4", productId: "350683", author: "Helena C.", location: "Curitiba, PR", rating: 5, date: "13/12/2025", comment: "Vestido deslumbrante! O vermelho cetim é intenso e chamativo. Amei cada detalhe." },
  { id: "cet5", productId: "350683", author: "Luciana F.", location: "Porto Alegre, RS", rating: 5, date: "11/12/2025", comment: "Perfeito para réveillon! O vestido é elegante e feminino. Qualidade excepcional." },
  { id: "cet6", productId: "350683", author: "Renata A.", location: "Salvador, BA", rating: 5, date: "09/12/2025", comment: "O cetim tem um toque macio incrível! O vestido valoriza muito o corpo." },
  { id: "cet7", productId: "350683", author: "Mariana G.", location: "Fortaleza, CE", rating: 4.5, date: "07/12/2025", comment: "Vestido sofisticado e elegante. O corte frente única é moderno e sensual." },
  { id: "cet8", productId: "350683", author: "Beatriz N.", location: "Recife, PE", rating: 5, date: "05/12/2025", comment: "Comprei para uma festa e arresei! O vermelho é vibrante e lindo." },

  // Vestido Frente Única Cetim Branco - 350683-10066 (8 reviews)
  { id: "cetb1", productId: "350683-10066", author: "Camila S.", location: "São Paulo, SP", rating: 5, date: "20/12/2025", comment: "O branco cetim é elegantíssimo! Perfeito para réveillon ou eventos sofisticados." },
  { id: "cetb2", productId: "350683-10066", author: "Patrícia M.", location: "Rio de Janeiro, RJ", rating: 5, date: "18/12/2025", comment: "A versão branca é clássica e atemporal. O cetim tem um brilho sutil e luxuoso." },
  { id: "cetb3", productId: "350683-10066", author: "Renata F.", location: "Curitiba, PR", rating: 4.5, date: "16/12/2025", comment: "Vestido lindo para ocasiões especiais! O corte frente única é muito elegante." },
  { id: "cetb4", productId: "350683-10066", author: "Daniela C.", location: "Belo Horizonte, MG", rating: 5, date: "14/12/2025", comment: "Me senti uma noiva! O branco cetim é impecável. Qualidade Farm Rio como sempre." },
  { id: "cetb5", productId: "350683-10066", author: "Larissa A.", location: "Porto Alegre, RS", rating: 5, date: "12/12/2025", comment: "O caimento é perfeito! Não marca e tem um movimento lindo ao andar." },
  { id: "cetb6", productId: "350683-10066", author: "Vanessa R.", location: "Salvador, BA", rating: 5, date: "10/12/2025", comment: "Vestido sofisticado e minimalista. O branco é clean e muito elegante." },
  { id: "cetb7", productId: "350683-10066", author: "Priscila G.", location: "Fortaleza, CE", rating: 4.5, date: "08/12/2025", comment: "Amei a modelagem! O cetim branco é de qualidade superior. Super recomendo." },
  { id: "cetb8", productId: "350683-10066", author: "Tatiana L.", location: "Brasília, DF", rating: 5, date: "06/12/2025", comment: "Perfeito para o ano novo! O vestido é elegante e muito bonito." },

  // Short Sarja Bicolor - 353247 (7 reviews)
  { id: "sho1", productId: "353247", author: "Marina S.", location: "São Paulo, SP", rating: 5, date: "19/12/2025", comment: "O short bicolor é muito estiloso! A combinação off-white e bege é sofisticada e versátil." },
  { id: "sho2", productId: "353247", author: "Bianca M.", location: "Rio de Janeiro, RJ", rating: 5, date: "17/12/2025", comment: "Perfeito para o verão! A sarja é fresquinha e o corte é muito favorecedor." },
  { id: "sho3", productId: "353247", author: "Aline R.", location: "Florianópolis, SC", rating: 4.5, date: "15/12/2025", comment: "O short combina com tudo! Já usei com várias blusas diferentes. Muito versátil." },
  { id: "sho4", productId: "353247", author: "Juliana C.", location: "Salvador, BA", rating: 5, date: "13/12/2025", comment: "A modelagem cintura alta é muito elegante! O short valoriza o corpo." },
  { id: "sho5", productId: "353247", author: "Carla F.", location: "Recife, PE", rating: 5, date: "11/12/2025", comment: "Qualidade excelente! A sarja é resistente e confortável. Os botões dourados são lindos." },
  { id: "sho6", productId: "353247", author: "Roberta A.", location: "Curitiba, PR", rating: 4.5, date: "09/12/2025", comment: "Peça básica que toda mulher deveria ter! Combina com qualquer ocasião." },
  { id: "sho7", productId: "353247", author: "Natália G.", location: "Porto Alegre, RS", rating: 5, date: "07/12/2025", comment: "Amei o short! A cor bicolor é diferente e sofisticada. Super recomendo." },

  // Vestido Gabrielle - 352160 (9 reviews)
  { id: "gab1", productId: "352160", author: "Fernanda R.", location: "São Paulo, SP", rating: 5, date: "20/12/2025", comment: "O vestido Gabrielle é lindo! A estampa é delicada e romântica. Perfeito para eventos." },
  { id: "gab2", productId: "352160", author: "Carolina M.", location: "Rio de Janeiro, RJ", rating: 5, date: "18/12/2025", comment: "Me apaixonei pela modelagem! O caimento é perfeito e muito feminino." },
  { id: "gab3", productId: "352160", author: "Amanda S.", location: "Belo Horizonte, MG", rating: 4.5, date: "16/12/2025", comment: "Vestido elegante e sofisticado. A estampa Gabrielle é exclusiva e linda." },
  { id: "gab4", productId: "352160", author: "Juliana F.", location: "Curitiba, PR", rating: 5, date: "14/12/2025", comment: "O tecido é de qualidade superior! Não amassa e tem um caimento fluido lindo." },
  { id: "gab5", productId: "352160", author: "Beatriz C.", location: "Salvador, BA", rating: 5, date: "12/12/2025", comment: "Comprei para usar no Natal e foi a escolha perfeita! Recebi muitos elogios." },
  { id: "gab6", productId: "352160", author: "Mariana A.", location: "Porto Alegre, RS", rating: 4.5, date: "10/12/2025", comment: "O vestido é versátil! Dá para usar de dia e à noite. Amei a estampa." },
  { id: "gab7", productId: "352160", author: "Isabela G.", location: "Recife, PE", rating: 5, date: "08/12/2025", comment: "Perfeito em todos os detalhes! O acabamento é impecável. Farm Rio nunca decepciona." },
  { id: "gab8", productId: "352160", author: "Letícia N.", location: "Fortaleza, CE", rating: 5, date: "06/12/2025", comment: "O vestido Gabrielle é um sonho! As cores são vibrantes e a modelagem é perfeita." },
  { id: "gab9", productId: "352160", author: "Rafaela L.", location: "Brasília, DF", rating: 5, date: "04/12/2025", comment: "Amei! O vestido é confortável e muito elegante. Já quero outros da coleção." },

  // Vestido Estruturado Branco - 350640 (8 reviews)
  { id: "est1", productId: "350640", author: "Lívia S.", location: "São Paulo, SP", rating: 5, date: "19/12/2025", comment: "O vestido estruturado branco é perfeição! O corte é impecável e muito elegante." },
  { id: "est2", productId: "350640", author: "Paula M.", location: "Rio de Janeiro, RJ", rating: 5, date: "17/12/2025", comment: "Perfeito para formaturas e eventos importantes! O branco é clássico e atemporal." },
  { id: "est3", productId: "350640", author: "Giovanna R.", location: "Curitiba, PR", rating: 4.5, date: "15/12/2025", comment: "A estrutura do vestido é perfeita! Não amassa e mantém a forma o dia todo." },
  { id: "est4", productId: "350640", author: "Helena F.", location: "Belo Horizonte, MG", rating: 5, date: "13/12/2025", comment: "Me senti sofisticada usando! O vestido valoriza muito o corpo." },
  { id: "est5", productId: "350640", author: "Luciana C.", location: "Porto Alegre, RS", rating: 5, date: "11/12/2025", comment: "O acabamento é impecável! Cada detalhe foi pensado com cuidado. Amei!" },
  { id: "est6", productId: "350640", author: "Renata A.", location: "Salvador, BA", rating: 5, date: "09/12/2025", comment: "Vestido elegante para ocasiões especiais! O branco estruturado é muito chique." },
  { id: "est7", productId: "350640", author: "Mariana G.", location: "Fortaleza, CE", rating: 4.5, date: "07/12/2025", comment: "Comprei para o casamento civil e foi perfeito! Simples e sofisticado." },
  { id: "est8", productId: "350640", author: "Beatriz N.", location: "Recife, PE", rating: 5, date: "05/12/2025", comment: "O vestido é uma joia! A qualidade é excepcional e o caimento é perfeito." },

  // Vestido Richelieu Mariana - 351265 (10 reviews)
  { id: "ric1", productId: "351265", author: "Camila R.", location: "São Paulo, SP", rating: 5, date: "20/12/2025", comment: "O bordado richelieu é uma obra de arte! O trabalho artesanal é visível em cada detalhe." },
  { id: "ric2", productId: "351265", author: "Patrícia S.", location: "Rio de Janeiro, RJ", rating: 5, date: "18/12/2025", comment: "Vestido mais lindo que já comprei! O richelieu floral é delicado e romântico." },
  { id: "ric3", productId: "351265", author: "Renata M.", location: "Curitiba, PR", rating: 4.5, date: "16/12/2025", comment: "A qualidade do bordado é excepcional! O vestido Mariana é uma peça de colecionador." },
  { id: "ric4", productId: "351265", author: "Daniela F.", location: "Belo Horizonte, MG", rating: 5, date: "14/12/2025", comment: "Me senti especial usando! O richelieu é um trabalho manual incrível." },
  { id: "ric5", productId: "351265", author: "Larissa C.", location: "Porto Alegre, RS", rating: 5, date: "12/12/2025", comment: "Vestido perfeito para casamentos e festas! O bordado é delicado e sofisticado." },
  { id: "ric6", productId: "351265", author: "Vanessa A.", location: "Salvador, BA", rating: 5, date: "10/12/2025", comment: "O vestido Richelieu Mariana é uma peça única! Vale cada centavo investido." },
  { id: "ric7", productId: "351265", author: "Priscila G.", location: "Fortaleza, CE", rating: 4.5, date: "08/12/2025", comment: "Bordado artesanal de alta qualidade! O vestido é elegante e atemporal." },
  { id: "ric8", productId: "351265", author: "Tatiana R.", location: "Recife, PE", rating: 5, date: "06/12/2025", comment: "Amei o trabalho do richelieu! O vestido é feminino e muito bonito." },
  { id: "ric9", productId: "351265", author: "Adriana L.", location: "Brasília, DF", rating: 5, date: "04/12/2025", comment: "O vestido é uma preciosidade! O bordado richelieu é feito com perfeição." },
  { id: "ric10", productId: "351265", author: "Marina N.", location: "Vitória, ES", rating: 5, date: "02/12/2025", comment: "Peça sofisticada que se destaca! O richelieu floral é lindo demais." },

  // Vestido Relicário - 353815 (7 reviews)
  { id: "rel1", productId: "353815", author: "Bianca S.", location: "São Paulo, SP", rating: 5, date: "19/12/2025", comment: "O vestido Relicário é encantador! A estampa vintage com medalhões é única e muito elegante." },
  { id: "rel2", productId: "353815", author: "Aline M.", location: "Rio de Janeiro, RJ", rating: 5, date: "17/12/2025", comment: "Vestido longo perfeito! O caimento é fluido e muito feminino. Amei a estampa." },
  { id: "rel3", productId: "353815", author: "Juliana R.", location: "Curitiba, PR", rating: 4.5, date: "15/12/2025", comment: "A estampa Relicário é diferente de tudo que já vi! Os pássaros e flores são lindos." },
  { id: "rel4", productId: "353815", author: "Carla F.", location: "Belo Horizonte, MG", rating: 5, date: "13/12/2025", comment: "O vestido tem uma vibe romântica incrível! Perfeito para ocasiões especiais." },
  { id: "rel5", productId: "353815", author: "Roberta C.", location: "Salvador, BA", rating: 5, date: "11/12/2025", comment: "Comprei para uma festa e foi sucesso! O vestido é elegante e muito confortável." },
  { id: "rel6", productId: "353815", author: "Natália A.", location: "Porto Alegre, RS", rating: 4.5, date: "09/12/2025", comment: "O vestido longo Relicário é uma peça atemporal! A estampa é sofisticada." },
  { id: "rel7", productId: "353815", author: "Fernanda G.", location: "Fortaleza, CE", rating: 5, date: "07/12/2025", comment: "Amei cada detalhe! Os medalhões ornamentais são um diferencial lindo." },

  // Vestido Rib Cavado Vermelho - 352414 (6 reviews)
  { id: "rib1", productId: "352414", author: "Carolina S.", location: "São Paulo, SP", rating: 5, date: "18/12/2025", comment: "O vestido rib vermelho é sensacional! O tecido é confortável e a cor é vibrante." },
  { id: "rib2", productId: "352414", author: "Amanda M.", location: "Rio de Janeiro, RJ", rating: 5, date: "16/12/2025", comment: "Perfeito para o verão! O cavado é moderno e a fenda lateral é um charme." },
  { id: "rib3", productId: "352414", author: "Juliana R.", location: "Curitiba, PR", rating: 4.5, date: "14/12/2025", comment: "O vermelho melancia é lindo! O vestido valoriza muito o corpo." },
  { id: "rib4", productId: "352414", author: "Beatriz F.", location: "Salvador, BA", rating: 5, date: "12/12/2025", comment: "Tecido macio e confortável! O vestido é simples e elegante ao mesmo tempo." },
  { id: "rib5", productId: "352414", author: "Mariana C.", location: "Porto Alegre, RS", rating: 5, date: "10/12/2025", comment: "Amei a amarração lateral! Dá para ajustar como preferir. Muito versátil." },
  { id: "rib6", productId: "352414", author: "Isabela A.", location: "Fortaleza, CE", rating: 4.5, date: "08/12/2025", comment: "O vestido rib é perfeito para o dia a dia! Confortável e estiloso." },

  // Vestido Guipure Domitila - 351224 (7 reviews)
  { id: "gui1", productId: "351224", author: "Lívia M.", location: "São Paulo, SP", rating: 5, date: "19/12/2025", comment: "O guipure é lindíssimo! O desenho de palmeiras vazadas é único e muito sofisticado." },
  { id: "gui2", productId: "351224", author: "Paula R.", location: "Rio de Janeiro, RJ", rating: 5, date: "17/12/2025", comment: "Vestido perfeito para casamentos! O guipure off white é elegante e romântico." },
  { id: "gui3", productId: "351224", author: "Giovanna S.", location: "Curitiba, PR", rating: 4.5, date: "15/12/2025", comment: "O trabalho do guipure é impecável! Cada palmeira é perfeitamente desenhada." },
  { id: "gui4", productId: "351224", author: "Helena F.", location: "Belo Horizonte, MG", rating: 5, date: "13/12/2025", comment: "Me senti uma noiva tropical! O vestido é sofisticado e único." },
  { id: "gui5", productId: "351224", author: "Luciana C.", location: "Salvador, BA", rating: 5, date: "11/12/2025", comment: "O vestido Guipure Domitila é uma obra de arte! Vale o investimento." },
  { id: "gui6", productId: "351224", author: "Renata A.", location: "Porto Alegre, RS", rating: 5, date: "09/12/2025", comment: "As mangas bufantes são lindas! O vestido é feminino e elegante." },
  { id: "gui7", productId: "351224", author: "Mariana G.", location: "Recife, PE", rating: 4.5, date: "07/12/2025", comment: "Amei o forro integrado! O vestido é confortável e não transparece." },

  // Vestido Urucum - 354888 (6 reviews)
  { id: "uru1", productId: "354888", author: "Camila S.", location: "São Paulo, SP", rating: 5, date: "18/12/2025", comment: "O vestido Urucum é perfeito para festas! O cut-out na cintura é moderno e sensual." },
  { id: "uru2", productId: "354888", author: "Patrícia M.", location: "Rio de Janeiro, RJ", rating: 5, date: "16/12/2025", comment: "O vermelho tomara que caia é lindo! Os laços frontais são um charme." },
  { id: "uru3", productId: "354888", author: "Renata R.", location: "Curitiba, PR", rating: 4.5, date: "14/12/2025", comment: "Vestido perfeito para o Natal! A cor é vibrante e a modelagem é elegante." },
  { id: "uru4", productId: "354888", author: "Daniela F.", location: "Belo Horizonte, MG", rating: 5, date: "12/12/2025", comment: "O babado da saia é lindo! O vestido tem movimento e é muito feminino." },
  { id: "uru5", productId: "354888", author: "Larissa C.", location: "Salvador, BA", rating: 5, date: "10/12/2025", comment: "Amei o design! O cut-out é discreto mas faz toda diferença. Muito estiloso." },
  { id: "uru6", productId: "354888", author: "Vanessa A.", location: "Fortaleza, CE", rating: 4.5, date: "08/12/2025", comment: "O vestido Urucum é um arraso! Perfeito para quem quer se destacar." },

  // Havaianas Brisa Serena - 361029 (6 reviews)
  { id: "hav1", productId: "361029", author: "Marina S.", location: "Rio de Janeiro, RJ", rating: 5, date: "17/12/2025", comment: "As Havaianas Farm Rio são as mais lindas! A estampa Brisa Serena é delicada e elegante." },
  { id: "hav2", productId: "361029", author: "Bianca M.", location: "São Paulo, SP", rating: 5, date: "15/12/2025", comment: "Super confortáveis! Usei o dia inteiro na praia sem nenhum desconforto." },
  { id: "hav3", productId: "361029", author: "Aline R.", location: "Florianópolis, SC", rating: 4.5, date: "13/12/2025", comment: "A estampa é linda e exclusiva! As cores combinam com tudo." },
  { id: "hav4", productId: "361029", author: "Juliana F.", location: "Salvador, BA", rating: 5, date: "11/12/2025", comment: "Perfeitas para o verão! A qualidade Havaianas + estampa Farm Rio é imbatível." },
  { id: "hav5", productId: "361029", author: "Carla C.", location: "Recife, PE", rating: 5, date: "09/12/2025", comment: "Comprei para usar no dia a dia e amei! São lindas e confortáveis." },
  { id: "hav6", productId: "361029", author: "Roberta A.", location: "Natal, RN", rating: 4.5, date: "07/12/2025", comment: "A parceria Farm Rio e Havaianas é perfeita! Chinelo lindo e de qualidade." },

  // Havaianas Flor de Fita - 358874 (6 reviews)
  { id: "hf1", productId: "358874", author: "Fernanda S.", location: "São Paulo, SP", rating: 5, date: "18/12/2025", comment: "A estampa Flor de Fita é linda! As cores são vibrantes e alegres." },
  { id: "hf2", productId: "358874", author: "Carolina M.", location: "Rio de Janeiro, RJ", rating: 5, date: "16/12/2025", comment: "Havaianas perfeitas! Confortáveis e com estampa exclusiva Farm Rio." },
  { id: "hf3", productId: "358874", author: "Amanda R.", location: "Florianópolis, SC", rating: 4.5, date: "14/12/2025", comment: "Amei as cores! A estampa floral é delicada e muito feminina." },
  { id: "hf4", productId: "358874", author: "Juliana F.", location: "Salvador, BA", rating: 5, date: "12/12/2025", comment: "Super confortáveis e lindas! Já quero outras estampas da coleção." },
  { id: "hf5", productId: "358874", author: "Beatriz C.", location: "Curitiba, PR", rating: 5, date: "10/12/2025", comment: "A qualidade é excelente! As Havaianas Farm Rio são as melhores." },
  { id: "hf6", productId: "358874", author: "Mariana A.", location: "Porto Alegre, RS", rating: 4.5, date: "08/12/2025", comment: "Chinelo lindo para o verão! A estampa Flor de Fita é encantadora." },

  // Havaianas RJ - 358879 (6 reviews)
  { id: "hrj1", productId: "358879", author: "Lívia S.", location: "Rio de Janeiro, RJ", rating: 5, date: "17/12/2025", comment: "As Havaianas RJ são um tributo lindo à cidade maravilhosa! Amei a estampa." },
  { id: "hrj2", productId: "358879", author: "Paula M.", location: "São Paulo, SP", rating: 5, date: "15/12/2025", comment: "Estampa exclusiva com ícones do Rio! Perfeitas para quem ama a cidade." },
  { id: "hrj3", productId: "358879", author: "Giovanna R.", location: "Niterói, RJ", rating: 4.5, date: "13/12/2025", comment: "Como carioca, amei representar! As Havaianas são lindas e confortáveis." },
  { id: "hrj4", productId: "358879", author: "Helena F.", location: "Petrópolis, RJ", rating: 5, date: "11/12/2025", comment: "Presente perfeito para quem ama o Rio! A estampa é criativa e alegre." },
  { id: "hrj5", productId: "358879", author: "Luciana C.", location: "Angra dos Reis, RJ", rating: 5, date: "09/12/2025", comment: "Chinelos lindos! A estampa RJ é colorida e muito brasileira." },
  { id: "hrj6", productId: "358879", author: "Renata A.", location: "Búzios, RJ", rating: 4.5, date: "07/12/2025", comment: "Amei a homenagem ao Rio! As Havaianas Farm Rio são sempre especiais." },

  // Additional products with reviews
  // Vestido Amor de Fruta - 352057 (6 reviews)
  { id: "amor1", productId: "352057", author: "Camila S.", location: "São Paulo, SP", rating: 5, date: "16/12/2025", comment: "A estampa Amor de Fruta é alegre e colorida! Perfeita para o verão brasileiro." },
  { id: "amor2", productId: "352057", author: "Patrícia M.", location: "Rio de Janeiro, RJ", rating: 5, date: "14/12/2025", comment: "Vestido lindo com frutas tropicais! O caimento é perfeito e muito confortável." },
  { id: "amor3", productId: "352057", author: "Renata R.", location: "Salvador, BA", rating: 4.5, date: "12/12/2025", comment: "As cores são vibrantes! O vestido traz alegria para qualquer dia." },
  { id: "amor4", productId: "352057", author: "Daniela F.", location: "Fortaleza, CE", rating: 5, date: "10/12/2025", comment: "A estampa de frutas é única! Nunca vi nada igual. Amei!" },
  { id: "amor5", productId: "352057", author: "Larissa C.", location: "Recife, PE", rating: 5, date: "08/12/2025", comment: "Perfeito para o verão! Leve, fresco e muito estiloso." },
  { id: "amor6", productId: "352057", author: "Vanessa A.", location: "Natal, RN", rating: 4.5, date: "06/12/2025", comment: "O vestido Amor de Fruta é pura alegria! Super recomendo." },

  // Vestido Peixe Correnteza - 351928 (6 reviews)
  { id: "peix1", productId: "351928", author: "Marina S.", location: "Rio de Janeiro, RJ", rating: 5, date: "15/12/2025", comment: "A estampa de peixes é incrível! O azul é profundo e lindo." },
  { id: "peix2", productId: "351928", author: "Bianca M.", location: "São Paulo, SP", rating: 5, date: "13/12/2025", comment: "Vestido perfeito para quem ama o mar! Os peixes parecem nadar no tecido." },
  { id: "peix3", productId: "351928", author: "Aline R.", location: "Florianópolis, SC", rating: 4.5, date: "11/12/2025", comment: "A estampa Correnteza é exclusiva! O vestido é leve e confortável." },
  { id: "peix4", productId: "351928", author: "Juliana F.", location: "Salvador, BA", rating: 5, date: "09/12/2025", comment: "Amei os detalhes da estampa! Cada peixe tem um desenho diferente." },
  { id: "peix5", productId: "351928", author: "Carla C.", location: "Recife, PE", rating: 5, date: "07/12/2025", comment: "O vestido é uma obra de arte! A estampa aquática é fascinante." },
  { id: "peix6", productId: "351928", author: "Roberta A.", location: "Natal, RN", rating: 4.5, date: "05/12/2025", comment: "Perfeito para dias de praia! O vestido é fresco e estiloso." },

  // Vestido Flor de Cogumelo Curto - 351564 (6 reviews)
  { id: "cog1", productId: "351564", author: "Fernanda S.", location: "São Paulo, SP", rating: 5, date: "14/12/2025", comment: "A estampa Flor de Cogumelo é mágica! Parece um conto de fadas." },
  { id: "cog2", productId: "351564", author: "Carolina M.", location: "Rio de Janeiro, RJ", rating: 5, date: "12/12/2025", comment: "Vestido encantador! Os cogumelos e flores criam um efeito lúdico lindo." },
  { id: "cog3", productId: "351564", author: "Amanda R.", location: "Curitiba, PR", rating: 4.5, date: "10/12/2025", comment: "A estampa é única e diferente! Nunca vi nada parecido." },
  { id: "cog4", productId: "351564", author: "Juliana F.", location: "Porto Alegre, RS", rating: 5, date: "08/12/2025", comment: "O vestido curto é perfeito! Modelagem confortável e estampa linda." },
  { id: "cog5", productId: "351564", author: "Beatriz C.", location: "Salvador, BA", rating: 5, date: "06/12/2025", comment: "Amei o conceito da estampa! Farm Rio sempre surpreendendo." },
  { id: "cog6", productId: "351564", author: "Mariana A.", location: "Fortaleza, CE", rating: 4.5, date: "04/12/2025", comment: "Vestido lindo e descontraído! Perfeito para o dia a dia." },

  // Vestido Lastex Flor de Cogumelo - 351562 (6 reviews)
  { id: "las1", productId: "351562", author: "Lívia S.", location: "São Paulo, SP", rating: 5, date: "13/12/2025", comment: "O lastex torna o vestido super confortável! A estampa é maravilhosa." },
  { id: "las2", productId: "351562", author: "Paula M.", location: "Rio de Janeiro, RJ", rating: 5, date: "11/12/2025", comment: "Vestido versátil! O lastex ajusta perfeitamente ao corpo." },
  { id: "las3", productId: "351562", author: "Giovanna R.", location: "Curitiba, PR", rating: 4.5, date: "09/12/2025", comment: "A estampa Flor de Cogumelo é encantadora! Amei o detalhe do lastex." },
  { id: "las4", productId: "351562", author: "Helena F.", location: "Belo Horizonte, MG", rating: 5, date: "07/12/2025", comment: "Super confortável! O lastex permite movimento e liberdade." },
  { id: "las5", productId: "351562", author: "Luciana C.", location: "Salvador, BA", rating: 5, date: "05/12/2025", comment: "O vestido é perfeito para o verão! Leve, fresco e estiloso." },
  { id: "las6", productId: "351562", author: "Renata A.", location: "Porto Alegre, RS", rating: 4.5, date: "03/12/2025", comment: "Amei a modelagem! O lastex valoriza o corpo de forma natural." },

  // Vestido Transpassado Maxi Perola - 351065 (6 reviews)
  { id: "tra1", productId: "351065", author: "Camila S.", location: "São Paulo, SP", rating: 5, date: "12/12/2025", comment: "O vestido transpassado é elegante! O tom pérola é sofisticado e atemporal." },
  { id: "tra2", productId: "351065", author: "Patrícia M.", location: "Rio de Janeiro, RJ", rating: 5, date: "10/12/2025", comment: "Perfeito para eventos! O corte transpassado é feminino e moderno." },
  { id: "tra3", productId: "351065", author: "Renata R.", location: "Curitiba, PR", rating: 4.5, date: "08/12/2025", comment: "O tom maxi pérola é lindo! Combina com diversas ocasiões." },
  { id: "tra4", productId: "351065", author: "Daniela F.", location: "Belo Horizonte, MG", rating: 5, date: "06/12/2025", comment: "O caimento transpassado valoriza a cintura! Muito elegante." },
  { id: "tra5", productId: "351065", author: "Larissa C.", location: "Salvador, BA", rating: 5, date: "04/12/2025", comment: "Vestido sofisticado! O tecido tem um brilho sutil e luxuoso." },
  { id: "tra6", productId: "351065", author: "Vanessa A.", location: "Fortaleza, CE", rating: 4.5, date: "02/12/2025", comment: "Amei o vestido transpassado! Perfeito para festas de fim de ano." },

  // Vestido Paetê Pérola do Mar - 351933 (6 reviews)
  { id: "pm1", productId: "351933", author: "Marina S.", location: "Rio de Janeiro, RJ", rating: 5, date: "11/12/2025", comment: "O vestido de paetê é deslumbrante! O efeito pérola do mar é único." },
  { id: "pm2", productId: "351933", author: "Bianca M.", location: "São Paulo, SP", rating: 5, date: "09/12/2025", comment: "Brilho perfeito para festas! O paetê é delicado e não incomoda." },
  { id: "pm3", productId: "351933", author: "Aline R.", location: "Florianópolis, SC", rating: 4.5, date: "07/12/2025", comment: "O tom pérola é sofisticado! O vestido reflete a luz de forma linda." },
  { id: "pm4", productId: "351933", author: "Juliana F.", location: "Salvador, BA", rating: 5, date: "05/12/2025", comment: "Me senti uma sereia! O vestido é luxuoso e muito especial." },
  { id: "pm5", productId: "351933", author: "Carla C.", location: "Recife, PE", rating: 5, date: "03/12/2025", comment: "Perfeito para réveillon! O paetê pérola do mar é impactante." },
  { id: "pm6", productId: "351933", author: "Roberta A.", location: "Natal, RN", rating: 4.5, date: "01/12/2025", comment: "O vestido é uma joia! O brilho discreto é elegante e sofisticado." },

  // Vestido Paetê Maxi Pérola - 352472 (6 reviews)
  { id: "pmp1", productId: "352472", author: "Fernanda S.", location: "São Paulo, SP", rating: 5, date: "10/12/2025", comment: "O paetê maxi pérola é incrível! O brilho é intenso mas elegante." },
  { id: "pmp2", productId: "352472", author: "Carolina M.", location: "Rio de Janeiro, RJ", rating: 5, date: "08/12/2025", comment: "Vestido de festa perfeito! O paetê reflete a luz de forma mágica." },
  { id: "pmp3", productId: "352472", author: "Amanda R.", location: "Curitiba, PR", rating: 4.5, date: "06/12/2025", comment: "Luxuoso e confortável! O paetê é macio e não arranha." },
  { id: "pmp4", productId: "352472", author: "Juliana F.", location: "Porto Alegre, RS", rating: 5, date: "04/12/2025", comment: "Me senti uma estrela! O vestido é deslumbrante." },
  { id: "pmp5", productId: "352472", author: "Beatriz C.", location: "Salvador, BA", rating: 5, date: "02/12/2025", comment: "O paetê maxi pérola é o mais bonito que já vi! Qualidade excepcional." },
  { id: "pmp6", productId: "352472", author: "Mariana A.", location: "Fortaleza, CE", rating: 4.5, date: "30/11/2025", comment: "Vestido perfeito para brilhar! O acabamento é impecável." },
];

export const getReviewsByProductId = (productId: string): Review[] => {
  return reviews.filter((review) => review.productId === productId);
};
