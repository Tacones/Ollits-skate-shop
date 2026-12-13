import { ApparelBrowser } from '@/components/apparel-browser';

export const metadata = {
  title: 'Vestuário | Ollits Skate Shop',
  description: 'Vestuário Ollits para skate, esporte, arte e estilo: masculino, feminino, infantil e unissex, com filtros por tipo de peça.',
};

export default function VestuarioPage() {
  return <main className="container-ollits py-10 md:py-16"><ApparelBrowser /></main>;
}
