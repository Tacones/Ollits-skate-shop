export type NewsCategory =
  | 'Skate mundial'
  | 'Brasil'
  | 'Atletas'
  | 'Competições'
  | 'Moda e estilo'
  | 'Lançamento de produtos das marcas que trabalhamos';

export type EditorialNews = {
  slug: string;
  title: string;
  summary: string;
  category: NewsCategory;
  publishedAt: string;
  displayDate: string;
  image: string;
  sourceName: string;
  sourceUrl: string;
  readingLabel: string;
  relatedNames?: string[];
};

export const newsCategories: NewsCategory[] = [
  'Skate mundial',
  'Brasil',
  'Atletas',
  'Competições',
  'Moda e estilo',
  'Lançamento de produtos das marcas que trabalhamos',
];

export const editorialNews: EditorialNews[] = [
  {
    slug: 'sls-nations-cup-2026-brasil-em-casa',
    title: 'Brasil entra em casa na primeira SLS Nations Cup',
    summary: 'Rayssa Leal, Giovanni Vianna, Filipe Mota e Wallace Gabriel formaram o time brasileiro na primeira edição da disputa por nações da SLS, realizada em São Paulo.',
    category: 'Brasil',
    publishedAt: '2026-12-12',
    displayDate: '12 dez 2026',
    image: '/noticias/brasil.jpg',
    sourceName: 'Street League Skateboarding',
    sourceUrl: 'https://www.streetleague.com/post/meet-the-teams-sls-nations-cup-2026',
    readingLabel: 'Ver escalações e formato',
    relatedNames: ['Rayssa Leal', 'Giovanni Vianna', 'Filipe Mota', 'Wallace Gabriel'],
  },
  {
    slug: 'mundial-street-2026-paraguai',
    title: 'O Mundial de Street 2026 abriu a corrida até Los Angeles 2028',
    summary: 'O campeonato em Assunção distribuiu uma das primeiras grandes pontuações do ciclo olímpico. Ginwoo Onodera e Yumeka Oda ficaram com os títulos; Rayssa Leal terminou a final feminina em sétimo.',
    category: 'Skate mundial',
    publishedAt: '2026-10-19',
    displayDate: '19 out 2026',
    image: '/noticias/mundial.jpg',
    sourceName: 'World Skate',
    sourceUrl: 'https://www.worldskate.org/skateboarding/news-skateboarding/3973-wsg-asu26-street-skateboarding-world-championship-results.html',
    readingLabel: 'Ler o resultado oficial',
    relatedNames: ['Ginwoo Onodera', 'Yumeka Oda', 'Rayssa Leal', 'Giovanni Vianna'],
  },
  {
    slug: 'sls-nations-cup-formato-inedito',
    title: 'Quatro equipes, dezesseis skatistas e uma disputa inédita',
    summary: 'A Nations Cup colocou Brasil, Estados Unidos, Japão e um time mundial frente a frente em um formato coletivo. É mais uma forma de mostrar como o skate competitivo continua criando novas narrativas.',
    category: 'Competições',
    publishedAt: '2026-12-12',
    displayDate: '12 dez 2026',
    image: '/noticias/competicoes.jpg',
    sourceName: 'Street League Skateboarding',
    sourceUrl: 'https://www.streetleague.com/post/meet-the-teams-sls-nations-cup-2026',
    readingLabel: 'Conhecer o formato',
    relatedNames: ['SLS Nations Cup', 'São Paulo'],
  },
  {
    slug: 'estilo-de-rua-skate-e-identidade',
    title: 'Moda no skate é linguagem: do shape ao jeito de chegar',
    summary: 'Editorial Ollits: roupa, tênis e acessórios não são fantasia de skatista. São ferramentas de movimento, identidade e pertencimento — para quem vive a rua e para quem está chegando agora.',
    category: 'Moda e estilo',
    publishedAt: '2026-12-13',
    displayDate: '13 dez 2026',
    image: '/noticias/estilo.jpg',
    sourceName: 'Editorial Ollits',
    sourceUrl: '/culture',
    readingLabel: 'Explorar a cultura Ollits',
  },
];
