import { whatsappUrl } from '@/lib/whatsapp';
import { WhatsAppMark } from './whatsapp-mark';
import { TrackedWhatsAppLink } from './tracked-whatsapp-link';

export function WhatsAppFloat() {
  return <TrackedWhatsAppLink href={whatsappUrl()} source="floating" ariaLabel="Falar com a Ollits pelo WhatsApp" className="whatsapp-float group"><WhatsAppMark size={18} /><span className="hidden sm:inline">Ajuda para seu setup</span><span className="sr-only">Abrir WhatsApp</span></TrackedWhatsAppLink>;
}
