// Receives NestLink's messages when their staff approve or reject someone's ID.
//
// This first version only writes down what a message looks like, so we can see how NestLink signs it.
// It verifies nobody and changes nothing. Names, emails and keys are never written to the logs.

const MAX_BYTES = 64 * 1024;
const text = new TextEncoder();

const reply = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** The shape of a message without its values: { event: 'text', user: { email: 'text' } }. */
function shape(value, depth = 0) {
  if (value === null) return 'empty';
  if (Array.isArray(value)) return value.length && depth < 5 ? [shape(value[0], depth + 1)] : 'list';
  if (typeof value === 'object') {
    if (depth >= 5) return 'object';
    const entries = Object.entries(value).slice(0, 50);
    return Object.fromEntries(entries.map(([k, v]) => [k.slice(0, 60), shape(v, depth + 1)]));
  }
  return { string: 'text', number: 'number', boolean: 'yes/no' }[typeof value];
}

async function hmac(secret, message) {
  const key = await crypto.subtle.importKey(
    'raw',
    text.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, text.encode(message)));
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return [hex, btoa(String.fromCharCode(...bytes))];
}

/** Which headers carry our key or a signature made with it. Returns names only, never values. */
async function findProof(headers, body, secret) {
  if (!secret) return ['NESTLINK_API_KEY is not set'];
  const list = [...headers];
  const found = list
    .filter(([, v]) => v === secret || v === `Bearer ${secret}`)
    .map(([k]) => `${k}: our API key`);
  const times = list.filter(([k, v]) => /time/i.test(k) && v.length < 40);
  const messages = [['body', body], ...times.map(([k, v]) => [`${k} + "." + body`, `${v}.${body}`])];
  for (const [label, message] of messages) {
    const [hex, base64] = await hmac(secret, message);
    for (const [k, v] of list)
      if (v.toLowerCase().includes(hex) || v.includes(base64)) found.push(`${k}: HMAC-SHA256 of ${label}`);
  }
  return found.length ? found : ['none found'];
}

Deno.serve(async (request) => {
  const secret = Deno.env.get('NESTLINK_API_KEY');
  if (request.method === 'GET') return reply(200, { ready: true, key_saved: !!secret });
  if (request.method !== 'POST') return reply(405, { error: 'Use POST' });

  if (Number(request.headers.get('content-length')) > MAX_BYTES) return reply(413, { error: 'Too large' });
  const body = await request.text();
  if (body.length > MAX_BYTES) return reply(413, { error: 'Too large' });

  let data = null;
  try {
    data = JSON.parse(body);
  } catch {
    // Not JSON. The log below says so.
  }
  const event = String(data?.event ?? '');
  console.log(
    JSON.stringify({
      nestlink: 'message received',
      event: /^[a-z0-9_.-]{1,40}$/i.test(event) ? event : 'not given',
      fields: data === null ? 'not JSON' : shape(data),
      headers: [...request.headers.keys()],
      proof: await findProof(request.headers, body, secret),
    }),
  );
  return reply(200, { received: true });
});
