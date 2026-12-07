import { whatsappUrl } from '@/lib/whatsapp';
import { WhatsAppMark } from './whatsapp-mark';

export function WhatsAppFloat() {
  return <a href={whatsappUrl()} target="_blank" rel="noreferrer" aria-label="Falar com a Ollits pelo WhatsApp" className="whatsapp-float group"><WhatsAppMark size={18} /><span className="hidden sm:inline">Ajuda para seu setup</span><span className="sr-only">Abrir WhatsApp</span></a>;
}
