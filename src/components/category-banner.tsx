import Image from 'next/image';
import { bannerAdultoPecas, bannerHomemShape, bannerJovemProtecao, bannerLongboard, bannerMulherSkate, bannerRodas, bannerTenis, bannerVestuario } from './banner-images';

// Banner com pessoa segurando produto da categoria (grupos por categoria-mãe
// para subcategorias pequenas) + boas-vindas leves logo abaixo da imagem.
const bannerByLabel: Record<string, { image: string; welcome: string }> = {
  Longboard: { image: bannerLongboard, welcome: 'Bem-vindo aos longboards: só boards completos e shapes de longboard, sem mistura.' },
  'Skate Completo': { image: bannerMulherSkate, welcome: 'Bem-vindo aos skates completos: montados, revisados e prontos para andar.' },
  Shapes: { image: bannerHomemShape, welcome: 'Bem-vindo aos shapes: escolha a largura certa para o seu tamanho.' },
  'Shape Maple': { image: bannerHomemShape, welcome: 'Bem-vindo aos shapes maple: leveza e resposta para evoluir nas manobras.' },
  'Marfim/Fiberglass': { image: bannerHomemShape, welcome: 'Bem-vindo aos shapes marfim e fiberglass: ótimo custo para começar e treinar.' },
  Trucks: { image: bannerAdultoPecas, welcome: 'Bem-vindo aos trucks: a medida certa deixa o skate estável e fácil de virar.' },
  Rodas: { image: bannerRodas, welcome: 'Bem-vindo às rodas: diâmetro e dureza mudam a velocidade e o conforto.' },
  Rolamentos: { image: bannerRodas, welcome: 'Bem-vindo aos rolamentos: rolagem lisa para o skate render mais.' },
  Acessórios: { image: bannerAdultoPecas, welcome: 'Bem-vindo às peças e acessórios: tudo para montar e cuidar do seu skate.' },
  Amortecedores: { image: bannerAdultoPecas, welcome: 'Bem-vindo aos amortecedores: ajuste a maciez da curva do seu skate.' },
  Lixas: { image: bannerHomemShape, welcome: 'Bem-vindo às lixas: aderência para o pé não escorregar.' },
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
};

export function CategoryBanner({ label }: { label: string }) {
  const banner = bannerByLabel[label];
  if (!banner) return null;
  return (
    <div className="mb-6">
      <div className="relative aspect-[21/9] overflow-hidden rounded-3xl bg-[#e8e5dc] sm:aspect-[3/1]">
        <Image src={banner.image} alt={`Pessoa com produto de ${label} na Ollits`} fill sizes="(max-width:768px) 100vw, 1200px" className="object-cover" priority />
      </div>
      <h1 className="display mt-4 text-4xl uppercase leading-[.9] sm:text-5xl">{label}</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-black/60">{banner.welcome}</p>
    </div>
  );
}
