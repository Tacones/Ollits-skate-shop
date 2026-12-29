export type CustomerDetails = {
  name: string;
  email: string;
  whatsapp: string;
  cep: string;
  street: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
};

export type CustomerDetailsResult =
  | { ok: true; customer: CustomerDetails }
  | { ok: false; error: string };

function text(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

/** Validação compartilhada (navegador e servidor) dos dados de entrega. */
export function validateCustomerDetails(input: unknown): CustomerDetailsResult {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const customer: CustomerDetails = {
    name: text(raw.name, 120),
    email: text(raw.email, 160).toLowerCase(),
    whatsapp: text(raw.whatsapp, 20).replace(/\D/g, ''),
    cep: text(raw.cep, 12).replace(/\D/g, ''),
    street: text(raw.street, 160),
    number: text(raw.number, 20),
    complement: text(raw.complement, 80) || undefined,
    district: text(raw.district, 80),
    city: text(raw.city, 80),
    state: text(raw.state, 2).toUpperCase(),
  };
  if (customer.name.split(/\s+/).filter(Boolean).length < 2) return { ok: false, error: 'Informe seu nome completo para a entrega.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) return { ok: false, error: 'Informe um e-mail válido.' };
  if (customer.whatsapp.length < 10 || customer.whatsapp.length > 13) return { ok: false, error: 'Informe um WhatsApp válido com DDD.' };
  if (customer.cep.length !== 8) return { ok: false, error: 'Informe um CEP válido para calcular o frete e a entrega.' };
  if (!customer.street || !customer.number || !customer.district || !customer.city) {
    return { ok: false, error: 'Informe rua, número, bairro e cidade para a entrega.' };
  }
  if (!/^[A-Z]{2}$/.test(customer.state)) return { ok: false, error: 'Informe a UF do endereço (ex.: SP).' };
  return { ok: true, customer };
}
