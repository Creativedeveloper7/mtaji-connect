// @vitest-environment node
import { createHmac } from 'node:crypto';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

const KEY = 'test-key-123';
const URL = 'https://example.test/nestlink-webhook';
const BODY = JSON.stringify({
  event: 'kyc.verified',
  email: 'ann@example.com',
  data: { name: 'Ann' },
  ok: true,
});
let handle;
let log;

beforeAll(async () => {
  globalThis.Deno = { env: { get: () => KEY }, serve: (fn) => (handle = fn) };
  await import('../supabase/functions/nestlink-webhook-ts/index.ts');
});
afterEach(() => vi.restoreAllMocks());

const post = async (body, headers = {}) => {
  log = vi.spyOn(console, 'log').mockImplementation(() => {});
  log.mockClear();
  const response = await handle(new Request(URL, { method: 'POST', body, headers }));
  return { status: response.status, line: log.mock.calls[0] && JSON.parse(log.mock.calls[0][0]) };
};

describe('NestLink webhook', () => {
  it('says it is ready', async () => {
    expect(await (await handle(new Request(URL))).json()).toEqual({ ready: true, key_saved: true });
  });

  it('logs the shape of a message but no personal details or keys', async () => {
    const { status, line } = await post(BODY, { 'X-API-Key': KEY });
    expect(status).toBe(200);
    expect(line.event).toBe('kyc.verified');
    expect(line.fields).toEqual({ event: 'text', email: 'text', data: { name: 'text' }, ok: 'yes/no' });
    expect(line.proof).toEqual(['x-api-key: our API key']);
    expect(JSON.stringify(line)).not.toMatch(/ann@|"Ann"|test-key/);
  });

  it('recognises signatures over the body, with or without a time', async () => {
    const sign = (m, as) => createHmac('sha256', KEY).update(m).digest(as);
    expect((await post(BODY, { 'X-Sig': `sha256=${sign(BODY, 'hex')}` })).line.proof).toEqual([
      'x-sig: HMAC-SHA256 of body',
    ]);
    const timed = { 'X-Timestamp': '1790000000', 'X-Sig': sign(`1790000000.${BODY}`, 'base64') };
    expect((await post(BODY, timed)).line.proof).toEqual(['x-sig: HMAC-SHA256 of x-timestamp + "." + body']);
    expect((await post(BODY, { 'X-Sig': 'nope' })).line.proof).toEqual(['none found']);
  });

  it('copes with bad and oversized messages', async () => {
    expect((await post('hello')).line.fields).toBe('not JSON');
    expect((await post('null')).status).toBe(200);
    expect((await post('x'.repeat(70000))).status).toBe(413);
  });
});
