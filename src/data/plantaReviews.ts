// Reviews específicos para o produto "Madeira Brasil Planta da Sorte + Monge da Sorte de Brinde"
// Product ID: 23cd769a-9ed9-4c1f-92b5-336685d6012f

import plantaReview1 from '@/assets/reviews/planta-review-1.png';
import plantaReview2 from '@/assets/reviews/planta-review-2.png';
import plantaReview3 from '@/assets/reviews/planta-review-3.png';
import plantaReview4 from '@/assets/reviews/planta-review-4.png';
import plantaReview5 from '@/assets/reviews/planta-review-5.png';
import plantaReview6 from '@/assets/reviews/planta-review-6.png';
import plantaReview7 from '@/assets/reviews/planta-review-7.png';
import plantaReview8 from '@/assets/reviews/planta-review-8.png';

export interface PlantaReview {
  id: string;
  productId: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  comment: string;
  image?: string;
}

const PLANTA_PRODUCT_ID = "23cd769a-9ed9-4c1f-92b5-336685d6012f";

// 8 Avaliações com imagens dos clientes
const reviewsWithImages: PlantaReview[] = [
  {
    id: "planta-img-1",
    productId: PLANTA_PRODUCT_ID,
    author: "Ricardo Oliveira",
    location: "São Paulo, SP",
    rating: 5,
    date: "28/01/2026",
    comment: "Chegou super bem embalada! Os primeiros brotos já estão aparecendo, estou muito feliz. Comprei duas, uma para dar de presente e outra para minha sala. O monge da sorte é muito fofo!",
    image: plantaReview1
  },
  {
    id: "planta-img-2",
    productId: PLANTA_PRODUCT_ID,
    author: "Fernanda Santos",
    location: "Curitiba, PR",
    rating: 5,
    date: "26/01/2026",
    comment: "Já está brotando depois de poucos dias na água! A qualidade da madeira é excelente, chegou sem nenhum dano. O brinde do monge veio junto certinho. Super recomendo!",
    image: plantaReview2
  },
  {
    id: "planta-img-3",
    productId: PLANTA_PRODUCT_ID,
    author: "Mariana Costa",
    location: "Rio de Janeiro, RJ",
    rating: 5,
    date: "24/01/2026",
    comment: "Simplesmente linda! Os brotos cresceram muito rápido, em menos de uma semana já tinha folhinhas. Ficou perfeita na minha escrivaninha. Energia muito boa!",
    image: plantaReview3
  },
  {
    id: "planta-img-4",
    productId: PLANTA_PRODUCT_ID,
    author: "Lucas Ferreira",
    location: "Belo Horizonte, MG",
    rating: 5,
    date: "22/01/2026",
    comment: "O monge da sorte ficou perfeito em cima! A planta está muito saudável e os brotos não param de crescer. Comprei para trazer sorte para minha casa nova e está dando certo!",
    image: plantaReview4
  },
  {
    id: "planta-img-5",
    productId: PLANTA_PRODUCT_ID,
    author: "Juliana Almeida",
    location: "Salvador, BA",
    rating: 5,
    date: "20/01/2026",
    comment: "Folhas lindas e vibrantes! Muito fácil de cuidar, só troco a água de vez em quando. O visual é incrível na minha estante. Já indiquei para todas as minhas amigas!",
    image: plantaReview5
  },
  {
    id: "planta-img-6",
    productId: PLANTA_PRODUCT_ID,
    author: "Pedro Henrique",
    location: "Fortaleza, CE",
    rating: 5,
    date: "18/01/2026",
    comment: "A madeira é robusta e saudável! Já está brotando lindamente. Dei de presente para minha mãe e ela amou. O monge da sorte é um charme extra!",
    image: plantaReview6
  },
  {
    id: "planta-img-7",
    productId: PLANTA_PRODUCT_ID,
    author: "Camila Rodrigues",
    location: "Porto Alegre, RS",
    rating: 5,
    date: "16/01/2026",
    comment: "Ficou lindo no pote de vidro! A planta trouxe muita energia positiva para minha casa. Os brotos crescem a cada dia e é lindo acompanhar. Super vale a pena!",
    image: plantaReview7
  },
  {
    id: "planta-img-8",
    productId: PLANTA_PRODUCT_ID,
    author: "Amanda Lima",
    location: "Brasília, DF",
    rating: 5,
    date: "14/01/2026",
    comment: "Muitos brotos! A planta cresceu muito bem, estou impressionada com a velocidade. O monge ficou perfeito combinando com a decoração. Melhor compra que fiz!",
    image: plantaReview8
  }
];

// Arrays para gerar avaliações variadas
const firstNames = [
  "Ana", "Maria", "Juliana", "Fernanda", "Camila", "Patricia", "Luciana", "Adriana", "Beatriz", "Carolina",
  "Daniela", "Gabriela", "Isabella", "Larissa", "Mariana", "Natalia", "Paula", "Renata", "Vanessa", "Aline",
  "Bruna", "Carla", "Debora", "Elaine", "Flavia", "Helena", "Ingrid", "Joana", "Katia", "Leticia",
  "Monica", "Nadia", "Olivia", "Priscila", "Rafaela", "Sandra", "Tatiana", "Valeria", "Ximena", "Yasmin",
  "Pedro", "Lucas", "Mateus", "Gabriel", "Rafael", "Bruno", "Carlos", "Diego", "Eduardo", "Felipe",
  "Gustavo", "Henrique", "Igor", "Joao", "Leandro", "Marcelo", "Nicolas", "Otavio", "Paulo", "Ricardo",
  "Sergio", "Thiago", "Vitor", "William", "Anderson", "Daniel", "Fernando", "Jorge", "Leonardo", "Roberto"
];

const lastNames = [
  "Silva", "Santos", "Oliveira", "Souza", "Rodrigues", "Ferreira", "Almeida", "Pereira", "Lima", "Gomes",
  "Costa", "Ribeiro", "Martins", "Carvalho", "Alves", "Rocha", "Vieira", "Monteiro", "Nunes", "Barbosa",
  "Araujo", "Mendes", "Freitas", "Moreira", "Cardoso", "Nascimento", "Lopes", "Marques", "Andrade", "Teixeira",
  "Dias", "Batista", "Moura", "Correia", "Castro", "Campos", "Reis", "Pinto", "Cunha", "Azevedo"
];

const locations = [
  "São Paulo, SP", "Rio de Janeiro, RJ", "Belo Horizonte, MG", "Curitiba, PR", "Porto Alegre, RS",
  "Salvador, BA", "Fortaleza, CE", "Brasília, DF", "Recife, PE", "Manaus, AM",
  "Florianópolis, SC", "Vitória, ES", "Goiânia, GO", "Natal, RN", "João Pessoa, PB",
  "Maceió, AL", "Campo Grande, MS", "Cuiabá, MT", "Teresina, PI", "Aracaju, SE",
  "Belém, PA", "São Luís, MA", "Palmas, TO", "Boa Vista, RR", "Rio Branco, AC",
  "Porto Velho, RO", "Macapá, AP", "Campinas, SP", "Guarulhos, SP", "Santos, SP",
  "Ribeirão Preto, SP", "Sorocaba, SP", "Niterói, RJ", "Duque de Caxias, RJ", "Londrina, PR",
  "Maringá, PR", "Joinville, SC", "Blumenau, SC", "Uberlândia, MG", "Juiz de Fora, MG"
];

const commentTemplates = [
  "Planta linda! Chegou super bem embalada e já está brotando. O monge da sorte é muito fofo, ficou perfeito na decoração.",
  "Comprei para presentear minha sogra e ela amou! A planta é resistente e fácil de cuidar. Recomendo demais!",
  "Maravilhosa! Os brotos cresceram muito rápido. Coloquei na minha mesa de trabalho e todos perguntam onde comprei.",
  "Super satisfeita com a compra! A madeira é de ótima qualidade e o monge é um charme extra. Já virou minha planta favorita.",
  "Chegou antes do prazo e muito bem protegida. A planta é robusta e saudável. Energia positiva garantida!",
  "Comprei duas, uma para mim e outra de presente. As duas estão lindas e cheias de brotos. Vale cada centavo!",
  "Adorei! Muito fácil de cuidar, só precisa trocar a água. Os brotos crescem a olhos vistos. Ficou linda na sala.",
  "Produto excelente! A planta veio saudável e já está brotando bastante. O monge da sorte é uma fofura!",
  "Amei minha plantinha! Chegou perfeita e os primeiros brotos já apareceram. O brinde do monge foi uma surpresa muito boa.",
  "Recomendo muito! A planta é linda e trouxe uma energia muito boa para minha casa. Pretendo comprar mais para presentear.",
  "Comprei pela segunda vez porque amei a primeira! A qualidade é sempre excelente. O monge fica lindo em cima.",
  "Estava procurando algo diferente para decorar e encontrei essa maravilha! Os brotos estão lindos.",
  "Melhor compra que fiz! A planta é resistente e fica linda em qualquer canto. O monge trouxe muita sorte!",
  "Planta perfeita para quem não tem muito tempo para cuidar. Só troco a água e ela cresce linda e saudável.",
  "Fiquei impressionada com a qualidade! A madeira é robusta e os brotos não param de crescer. Muito satisfeita!",
  "Dei de presente para minha mãe e ela ficou emocionada! A planta é linda e o monge muito significativo.",
  "Comprei sem muitas expectativas e me surpreendi! A planta é linda e o atendimento foi excelente.",
  "Já tinha visto em outras lojas mas o preço aqui foi o melhor! Chegou rápido e em perfeitas condições.",
  "A planta trouxe muita prosperidade para minha casa! Os brotos crescem todos os dias. Estou encantada!",
  "Produto de qualidade superior! A embalagem veio perfeita e a planta super saudável. O monge é lindo!",
  "Comprei para meu escritório e todos os colegas elogiaram! A planta traz uma energia muito boa ao ambiente.",
  "Simplesmente apaixonada! A madeira é grossa e saudável, os brotos são vigorosos. Monge da sorte perfeito!",
  "Excelente custo-benefício! A planta é grande, saudável e o brinde veio junto certinho. Recomendo!",
  "Essa planta é incrível! Em poucos dias já tinha vários brotos. O monge ficou perfeito em cima dela.",
  "Comprei para decorar minha varanda e ficou maravilhosa! Os vizinhos já perguntaram onde comprei.",
  "A planta chegou maior do que eu esperava! Muito satisfeita com a compra. Os brotos já estão enormes.",
  "Presenteei minha avó e ela chorou de emoção! A planta é significativa e muito bonita. Obrigada!",
  "Nunca tinha visto uma planta assim! É única e traz uma energia muito especial. Super recomendo!",
  "Comprei para colocar na entrada da minha casa, dizem que traz sorte. Está linda e cheia de brotos!",
  "A qualidade é surpreendente! A madeira é pesada e saudável, os brotos crescem rápido. Amei o monge!",
  "Planta perfeita para presentear! Comprei 3 e todas vieram lindas. O monge é o diferencial.",
  "Fiz um unboxing e a embalagem estava impecável! A planta veio protegida e o monge intacto. Nota 10!",
  "Comprei para meu feng shui e a energia da casa mudou! A planta é poderosa e muito bonita.",
  "Os brotos não param de crescer! Em uma semana já tinha folhas enormes. Muito satisfeita com a compra.",
  "Planta resistente e fácil de cuidar! Perfeita para quem viaja muito como eu. Só troco a água.",
  "A madeira é grossa e saudável! Os brotos são vigorosos e crescem rápido. O monge ficou lindo em cima.",
  "Comprei desacreditada e me apaixonei! A planta é tudo que promete e mais. Super indico!",
  "Presente perfeito para qualquer ocasião! A planta é significativa e o monge é uma lembrança especial.",
  "Estou na terceira compra! Dou de presente para todos os aniversários. Sempre faz sucesso!",
  "A planta veio enorme! Muito maior que nas fotos. Os brotos já estavam nascendo. Amei!",
  "Decoração única! A planta trouxe vida para minha estante. O monge é o toque especial.",
  "Comprei para minha filha que ama plantas e ela adorou! Fácil de cuidar e muito bonita.",
  "A entrega foi super rápida! A planta veio saudável e o monge bem embalado. Nota 1000!",
  "Planta da sorte real! Desde que comprei só aconteceram coisas boas. Obrigada!",
  "Os brotos crescem absurdamente rápido! Em poucos dias a planta já estava cheia de folhas.",
  "Comprei para meu quarto e a energia mudou completamente! Durmo muito melhor agora.",
  "A qualidade da madeira é impressionante! Robusta e cheia de vida. Os brotos não param!",
  "Presente de Natal perfeito! Minha família inteira amou. Já encomendei mais para o próximo ano.",
  "A planta é ainda mais bonita ao vivo! As fotos não fazem justiça. Estou encantada!",
  "Comprei meio desacreditada mas me surpreendi! A planta é linda e realmente traz boas energias."
];

// Função para gerar data aleatória nos últimos 90 dias
const generateRandomDate = (index: number): string => {
  const today = new Date(2026, 1, 2); // 02/02/2026
  const daysAgo = Math.floor(index / 4) + 1; // Distribui as datas
  const date = new Date(today);
  date.setDate(date.getDate() - daysAgo);
  
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  
  return `${day}/${month}/${year}`;
};

// Função para gerar rating (maioria 5, alguns 4.5)
const generateRating = (index: number): number => {
  // 85% das avaliações são 5, 15% são 4.5
  return index % 7 === 0 ? 4.5 : 5;
};

// Gerar 342 avaliações apenas texto
const generateTextOnlyReviews = (): PlantaReview[] => {
  const reviews: PlantaReview[] = [];
  
  for (let i = 0; i < 342; i++) {
    const firstName = firstNames[i % firstNames.length];
    const lastName = lastNames[(i * 3) % lastNames.length];
    const location = locations[i % locations.length];
    const comment = commentTemplates[i % commentTemplates.length];
    
    reviews.push({
      id: `planta-text-${i + 1}`,
      productId: PLANTA_PRODUCT_ID,
      author: `${firstName} ${lastName}`,
      location: location,
      rating: generateRating(i),
      date: generateRandomDate(i),
      comment: comment
    });
  }
  
  return reviews;
};

// Combinar todas as avaliações (8 com imagem + 342 texto)
export const plantaReviews: PlantaReview[] = [
  ...reviewsWithImages,
  ...generateTextOnlyReviews()
];

// Função para obter reviews do produto planta
export const getPlantaReviews = (): PlantaReview[] => {
  return plantaReviews;
};

// Função para obter apenas reviews com imagem
export const getPlantaReviewsWithImages = (): PlantaReview[] => {
  return reviewsWithImages;
};

// Estatísticas
export const getPlantaReviewStats = () => {
  const total = plantaReviews.length;
  const avgRating = plantaReviews.reduce((acc, r) => acc + r.rating, 0) / total;
  const withImages = reviewsWithImages.length;
  
  return {
    total,
    avgRating: Math.round(avgRating * 10) / 10,
    withImages
  };
};
