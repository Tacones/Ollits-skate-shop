import type { Metadata } from 'next';
import Link from 'next/link';
import { ageBands } from '@/lib/parents';
import { whatsappUrl } from '@/lib/whatsapp';

export const metadata: Metadata = {
  title: 'Guia de tamanho de skate para pais | Ollits Skate Shop',
  description: 'Qual tamanho de skate comprar para seu filho? Tabela simples por idade, altura e número do pé, com FAQ para pais que não conhecem skate.',
};

const faq = [
  ['O skate completo vem montado?', 'Sim. Skate completo sai da caixa pronto para andar: tábua (shape), trucks, rodas, rolamentos e lixa já montados. Você não precisa de ferramenta nem de peça extra para começar.'],
  ['E se eu comprar só o shape?', 'Shape é só a tábua. Para andar, faltam trucks (eixos), rodas, rolamentos, lixa e parafusos de base. Para o primeiro skate, recomendamos o completo ou um dos kits fechados.'],
  ['O que mais falta para começar com segurança?', 'Capacete e kit de proteções (joelheira e cotoveleira). É o que o Kit Seguro já junta para você, com preço fechado.'],
  ['E se eu errar o tamanho?', 'Acontece — criança cresce rápido. Fale com a gente no WhatsApp: orientamos a troca de tamanho conforme nossa política de trocas, sem você ficar com um skate parado.'],
  ['Skate de loja de brinquedo serve?', 'Para brincar uma vez, talvez. Para aprender de verdade, não: truck fraco, roda de plástico e tábua que quebra desanimam a criança e podem machucar. Um completo de skate shop dura e ensina certo.'],
  ['Preciso entender de skate para comprar?', 'Não. Escolha pela idade na página inicial ou chame no WhatsApp dizendo idade e altura da criança. A gente indica o tamanho e o kit certos.'],
];

export default function GuiaPage() {
  return (
    <div className="container-ollits py-12 md:py-20">
      <p className="eyebrow text-[var(--accent)]">Guia para pais e mães</p>
      <h1 className="display mt-3 max-w-3xl text-5xl uppercase leading-[.85] md:text-7xl">Qual tamanho de skate para meu filho?</h1>
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-black/65">
        Sem jargão: o que manda é a <strong>altura</strong> da criança, depois a idade e o número do pé.
        Shape é a tábua do skate; a largura dela (em polegadas, o número tipo 8.0&quot;) é o tamanho que você escolhe.
      </p>

      <div className="mt-10 overflow-x-auto border border-black bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-black bg-[#242321] text-white">
              {['Idade', 'Altura', 'Pé (calçado)', 'Shape (tábua)', 'Truck (eixo)', 'Roda'].map((head) => (
                <th key={head} className="px-4 py-3 text-[10px] font-black uppercase tracking-widest">{head}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ageBands.map((band) => (
              <tr key={band.slug} className="border-b border-black/10 last:border-0">
                <td className="px-4 py-4 font-black">{band.ages}</td>
                <td className="px-4 py-4">{band.height}</td>
                <td className="px-4 py-4">{band.shoe}</td>
                <td className="px-4 py-4 font-bold">{band.shapeSize}</td>
                <td className="px-4 py-4">{band.truckSize}</td>
                <td className="px-4 py-4">{band.wheelSize}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {ageBands.map((band) => (
          <Link key={band.slug} href={`/primeiro-skate/${band.slug}`} className="group border border-black bg-white p-5 transition hover:bg-[#242321] hover:text-white">
            <p className="display text-3xl uppercase">{band.label}</p>
            <p className="mt-2 text-xs leading-relaxed opacity-70">{band.summary}</p>
            <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">Ver skates para essa idade ↗</p>
          </Link>
        ))}
      </div>

      <section className="mt-14" aria-labelledby="faq-title">
        <h2 id="faq-title" className="display text-5xl uppercase leading-[.85] md:text-6xl">Perguntas de quem<br />nunca comprou skate</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {faq.map(([question, answer]) => (
            <article key={question} className="border border-black/15 bg-white p-5">
              <h3 className="font-black">{question}</h3>
              <p className="mt-2 text-sm leading-relaxed text-black/65">{answer}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-5 bg-[#242321] p-6 text-white md:p-8">
        <div>
          <p className="display text-4xl uppercase leading-[.85]">Ainda em dúvida?</p>
          <p className="mt-2 max-w-md text-sm text-white/70">Manda idade e altura da criança no WhatsApp. Atendimento humano, sem robô e sem empurrar produto errado.</p>
        </div>
        <a href={whatsappUrl('Olá, Ollits! Quero comprar o primeiro skate para meu filho(a) e preciso de ajuda com o tamanho.')} target="_blank" rel="noreferrer" className="bg-[var(--accent)] px-6 py-4 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-black">
          Pedir ajuda no WhatsApp
        </a>
      </div>
    </div>
  );
}
