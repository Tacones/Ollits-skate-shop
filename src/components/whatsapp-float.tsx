import { whatsappUrl } from '@/lib/whatsapp';

export function WhatsAppFloat() {
  return <a href={whatsappUrl()} target="_blank" rel="noreferrer" aria-label="Falar com a Ollits pelo WhatsApp" className="whatsapp-float group"><span className="hidden sm:inline">Ajuda para seu setup</span><span aria-hidden="true" className="text-[10px] font-black leading-none">WA</span><span className="sr-only">Abrir WhatsApp</span></a>;
}
