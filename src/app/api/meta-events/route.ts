import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Dataset/Pixel Meta da Ollits (ID público, mesmo do navegador).
const META_DATASET_ID = '1171132035672719';

const ALLOWED_EVENTS = new Set([
  'PageView',
  'ViewContent',
  'AddToCart',
  'InitiateCheckout',
  'Purchase',
  'Contact',
  'Search',
  'Lead',
  'CompleteRegistration',
]);

type MetaEventPayload = {
  event?: unknown;
  eventId?: unknown;
  eventSourceUrl?: unknown;
  params?: unknown;
  fbp?: unknown;
  fbc?: unknown;
};

function cleanString(value: unknown, max = 500): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().slice(0, max);
  return trimmed || undefined;
}

function cleanParams(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const out: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value as Record<string, unknown>).slice(0, 30)) {
    if (!/^[a-zA-Z0-9_]{1,64}$/.test(key)) continue;
    if (typeof item === 'string') out[key] = item.slice(0, 500);
    else if (typeof item === 'number' && Number.isFinite(item)) out[key] = item;
    else if (typeof item === 'boolean') out[key] = item;
    else if (Array.isArray(item)) {
      out[key] = item.slice(0, 50).map((entry) => {
        if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
          const row: Record<string, unknown> = {};
          for (const [rowKey, rowValue] of Object.entries(entry as Record<string, unknown>).slice(0, 10)) {
            if (typeof rowValue === 'string') row[rowKey] = rowValue.slice(0, 200);
            else if (typeof rowValue === 'number' && Number.isFinite(rowValue)) row[rowKey] = rowValue;
          }
          return row;
        }
        return typeof entry === 'string' ? entry.slice(0, 200) : entry;
      });
    }
  }
  return out;
}

/**
 * Espelho servidor (Conversions API) dos eventos do Pixel.
 *
 * Sem META_CAPI_ACCESS_TOKEN na Vercel ele é inerte: responde 204 e não
 * envia nada (não inventamos token). Com o token gerado no Gerenciador de
 * Eventos, cada evento do navegador é espelhado com o MESMO event_id,
 * então a Meta deduplica navegador + servidor e o evento conta uma vez —
 * mesmo se um bloqueador impedir o fbevents.js no navegador do cliente.
 * META_CAPI_TEST_EVENT_CODE (opcional) manda para "Eventos de teste".
 */
export async function POST(request: Request) {
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  if (!token) return new NextResponse(null, { status: 204 });

  let payload: MetaEventPayload;
  try {
    payload = (await request.json()) as MetaEventPayload;
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }

  const event = cleanString(payload.event, 64);
  if (!event || !ALLOWED_EVENTS.has(event)) {
    return NextResponse.json({ ok: false, error: 'event_not_allowed' }, { status: 400 });
  }

  const eventId = cleanString(payload.eventId, 128);
  const eventSourceUrl = cleanString(payload.eventSourceUrl, 1000);
  const fbp = cleanString(payload.fbp, 200);
  const fbc = cleanString(payload.fbc, 500);
  const forwardedFor = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const userAgent = request.headers.get('user-agent')?.slice(0, 500);

  const body: Record<string, unknown> = {
    data: [
      {
        event_name: event,
        event_time: Math.floor(Date.now() / 1000),
        ...(eventId ? { event_id: eventId } : {}),
        ...(eventSourceUrl ? { event_source_url: eventSourceUrl } : {}),
        action_source: 'website',
        user_data: {
          ...(forwardedFor ? { client_ip_address: forwardedFor } : {}),
          ...(userAgent ? { client_user_agent: userAgent } : {}),
          ...(fbp ? { fbp } : {}),
          ...(fbc ? { fbc } : {}),
        },
        custom_data: cleanParams(payload.params),
      },
    ],
  };
  const testEventCode = process.env.META_CAPI_TEST_EVENT_CODE;
  if (testEventCode) body.test_event_code = testEventCode;

  try {
    const response = await fetch(
      `https://graph.facebook.com/v21.0/${META_DATASET_ID}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!response.ok) {
      return NextResponse.json({ ok: false, status: response.status }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'meta_unreachable' }, { status: 502 });
  }
}
