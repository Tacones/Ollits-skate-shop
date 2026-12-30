import Image from 'next/image';
import { bannerAdultoPecas, bannerCriancas12, bannerFeminino, bannerMasculino, bannerShapeDeck, bannerShapeMaple, bannerShapeMarfim, bannerCriancas57, bannerCriancas811, bannerHomemShape, bannerJovemProtecao, bannerLongboard, bannerMulherSkate, bannerPrimeiroSkate, bannerRodas, bannerTenis, bannerVestuario } from './banner-images';

// Banner com pessoa segurando produto da categoria (grupos por categoria-mãe
// para subcategorias pequenas) + boas-vindas leves logo abaixo da imagem.
const bannerByLabel: Record<string, { image: string; welcome: string }> = {
  Longboard: { image: bannerLongboard, welcome: 'Bem-vindo aos longboards: só boards completos e shapes de longboard, sem mistura.' },
  'Skate Completo': { image: bannerMulherSkate, welcome: 'Bem-vindo aos skates completos: montados, revisados e prontos para andar.' },
  Shapes: { image: bannerShapeDeck, welcome: 'Bem-vindo aos shapes: escolha a largura certa para o seu tamanho.' },
  'Shape Maple': { image: bannerShapeMaple, welcome: 'Bem-vindo aos shapes maple: leveza e resposta para evoluir nas manobras.' },
  'Marfim/Fiberglass': { image: bannerShapeMarfim, welcome: 'Bem-vindo aos shapes marfim e fiberglass: ótimo custo para começar e treinar.' },
  Trucks: { image: bannerAdultoPecas, welcome: 'Bem-vindo aos trucks: a medida certa deixa o skate estável e fácil de virar.' },
  Rodas: { image: bannerRodas, welcome: 'Bem-vindo às rodas: diâmetro e dureza mudam a velocidade e o conforto.' },
  Rolamentos: { image: bannerRodas, welcome: 'Bem-vindo aos rolamentos: rolagem lisa para o skate render mais.' },
  Acessórios: { image: bannerAdultoPecas, welcome: 'Bem-vindo às peças e acessórios: tudo para montar e cuidar do seu skate.' },
  Amortecedores: { image: bannerAdultoPecas, welcome: 'Bem-vindo aos amortecedores: ajuste a maciez da curva do seu skate.' },
  Lixas: { image: bannerAdultoPecas, welcome: 'Bem-vindo às lixas: aderência para o pé não escorregar.' },
  Parafusos: { image: bannerAdultoPecas, welcome: 'Bem-vindo aos parafusos: fixação firme do truck no shape.' },
  'Equipamentos de Proteção': { image: bannerJovemProtecao, welcome: 'Bem-vindo à proteção: capacete e kits para andar com segurança.' },
  Ferramentas: { image: bannerAdultoPecas, welcome: 'Bem-vindo às ferramentas: monte e ajuste seu skate em casa.' },
  'Tech Deck': { image: bannerRodas, welcome: 'Bem-vindo ao tech deck: skate de dedo para treinar em qualquer lugar.' },
  Grabber: { image: bannerAdultoPecas, welcome: 'Bem-vindo aos grabbers: para segurar e transportar seu skate.' },
  Tênis: { image: bannerTenis, welcome: 'Bem-vindo aos tênis: conforto e aderência para a sessão e para o dia a dia.' },
  Vestuário: { image: bannerVestuario, welcome: 'Bem-vindo ao vestuário: peças para a sessão e para a rua.' },
  Camisetas: { image: bannerVestuario, welcome: 'Bem-vindo às camisetas: escolha o tamanho e o estilo.' },
  Calças: { image: bannerVestuario, welcome: 'Bem-vindo às calças: liberdade para se mover no skate.' },
  Bermudas: { image: bannerVestuario, welcome: 'Bem-vindo às bermudas: leveza para os dias de rolê.' },
  Blusas: { image: bannerVestuario, welcome: 'Bem-vindo às blusas e moletons: aquecimento com estilo.' },
  Bonés: { image: bannerVestuario, welcome: 'Bem-vindo aos bonés: proteção do sol com atitude.' },
  Meias: { image: bannerTenis, welcome: 'Bem-vindo às meias: conforto dentro do tênis de skate.' },
  Mochilas: { image: bannerVestuario, welcome: 'Bem-vindo às mochilas: leve seu skate e suas coisas juntos.' },
  Toucas: { image: bannerVestuario, welcome: 'Bem-vindo às toucas: estilo para os dias frios.' },
  Cintos: { image: bannerVestuario, welcome: 'Bem-vindo aos cintos: ajuste firme para andar sem preocupação.' },
  Cuecas: { image: bannerVestuario, welcome: 'Bem-vindo às cuecas boxer: conforto para o dia todo.' },
  Skate: { image: bannerMulherSkate, welcome: 'Bem-vindo ao skate: completos, peças e proteção num só lugar.' },
  'A loja': { image: bannerMulherSkate, welcome: 'Bem-vindo à Ollits: completos, peças, proteção, tênis e vestuário num só lugar.' },
  'Primeiro skate': { image: bannerPrimeiroSkate, welcome: 'Bem-vindo ao primeiro skate: tamanho certo por idade, montado e com proteção.' },
  '5 a 7 anos': { image: bannerCriancas57, welcome: 'Bem-vindo! Skates no tamanho certo para 5 a 7 anos, montados e prontos para andar.' },
  '8 a 11 anos': { image: bannerCriancas811, welcome: 'Bem-vindo! Skates no tamanho certo para 8 a 11 anos, montados e prontos para andar.' },
  '12 anos ou mais': { image: bannerCriancas12, welcome: 'Bem-vindo! Skates para 12 anos ou mais, do primeiro rolê à evolução nas manobras.' },
  'Monte seu skate': { image: bannerAdultoPecas, welcome: 'Bem-vindo ao monte seu skate: escolha peça por peça e a gente monta para você.' },
  'Guia de tamanho': { image: bannerJovemProtecao, welcome: 'Bem-vindo ao guia de tamanho: idade e altura viram o skate certo, sem jargão.' },
  Feminino: { image: bannerFeminino, welcome: 'Bem-vinda ao feminino: tênis, roupas e acessórios para o seu rolê, do seu jeito.' },
  Masculino: { image: bannerMasculino, welcome: 'Bem-vindo ao masculino: tênis, roupas e acessórios para a sessão e para a rua.' },
  Kits: { image: bannerCriancas57, welcome: 'Bem-vindo aos kits: skate, capacete e proteção juntos, sem faltar nada.' },
};

// Padrão único Ollits: banner comprido horizontal, pessoa com produto,
// título leve logo abaixo da imagem e boas-vindas curtas.
export function PageBanner({ image, title, welcome, alt }: { image: string; title: string; welcome: string; alt?: string }) {
  return (
    <div className="mb-6">
      <div className="relative aspect-[21/9] overflow-hidden rounded-3xl bg-[#e8e5dc] sm:aspect-[3/1]">
        <Image src={image} alt={alt ?? `Pessoa com produto de ${title} na Ollits`} fill sizes="(max-width:768px) 100vw, 1200px" className="object-cover" priority />
      </div>
      <h1 className="display mt-4 text-4xl uppercase leading-[.9] sm:text-5xl">{title}</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-black/60">{welcome}</p>
    </div>
  );
}

export function CategoryBanner({ label, title }: { label: string; title?: string }) {
  const banner = bannerByLabel[label] ?? { image: bannerMulherSkate, welcome: `Bem-vindo a ${label}: produtos selecionados da Ollits para você.` };
  return <PageBanner image={banner.image} title={title ?? label} welcome={banner.welcome} />;
}
