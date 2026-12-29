import assert from 'node:assert/strict';
import test from 'node:test';
import { validateCustomerDetails } from '../src/lib/customer-details.ts';

const valid = {
  name: 'Maria Silva', email: 'MARIA@exemplo.com', whatsapp: '(11) 99999-0000',
  cep: '01310-100', street: 'Av. Paulista', number: '1000', district: 'Bela Vista',
  city: 'São Paulo', state: 'sp',
};

test('aceita endereço completo e normaliza os dados', () => {
  const result = validateCustomerDetails(valid);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.customer.email, 'maria@exemplo.com');
    assert.equal(result.customer.whatsapp, '11999990000');
    assert.equal(result.customer.cep, '01310100');
    assert.equal(result.customer.state, 'SP');
  }
});

test('rejeita pedido sem número da casa ou WhatsApp', () => {
  assert.equal(validateCustomerDetails({ ...valid, number: '' }).ok, false);
  assert.equal(validateCustomerDetails({ ...valid, whatsapp: '123' }).ok, false);
  assert.equal(validateCustomerDetails(null).ok, false);
});
