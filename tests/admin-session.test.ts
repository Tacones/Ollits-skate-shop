import assert from 'node:assert/strict';
import test from 'node:test';
import { createAdminSessionToken, passwordsMatch, verifyAdminSessionToken } from '../src/lib/admin-session.ts';

test('senha correta confere e incorreta não', () => {
  assert.equal(passwordsMatch('senha-forte-123', 'senha-forte-123'), true);
  assert.equal(passwordsMatch('errada', 'senha-forte-123'), false);
  assert.equal(passwordsMatch('', 'senha-forte-123'), false);
  assert.equal(passwordsMatch('senha-forte-123', ''), false);
});

test('token de sessão válido, adulterado e expirado', () => {
  const now = 1_700_000_000_000;
  const token = createAdminSessionToken('segredo', now);
  assert.equal(verifyAdminSessionToken(token, 'segredo', now + 1000), true);
  assert.equal(verifyAdminSessionToken(token, 'outro-segredo', now + 1000), false);
  assert.equal(verifyAdminSessionToken(`${token}x`, 'segredo', now + 1000), false);
  assert.equal(verifyAdminSessionToken(token, 'segredo', now + 8 * 24 * 60 * 60 * 1000), false);
  assert.equal(verifyAdminSessionToken(undefined, 'segredo', now), false);
});
