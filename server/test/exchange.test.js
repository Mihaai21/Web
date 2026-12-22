import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { login, pregatesteDate } from './helpers.js';

let ana;

beforeAll(async () => {
  await pregatesteDate();
  ana = await login('ana@test.ro');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => vi.unstubAllGlobals());

function serviciulRaspunde(raspuns) {
  vi.stubGlobal('fetch', async () => raspuns);
}

describe('cursul valutar', () => {
  it('intoarce cursul primit', async () => {
    serviciulRaspunde(Response.json({ currency: 'EUR', rate: 5.3 }));
    const res = await ana.get('/api/exchange-rate').expect(200);
    expect(res.body).toEqual({ currency: 'EUR', rate: 5.3 });
  });

  it('serviciul da eroare sau trimite un curs invalid: 503', async () => {
    serviciulRaspunde(new Response('', { status: 500 }));
    await ana.get('/api/exchange-rate').expect(503);
    serviciulRaspunde(Response.json({ rate: -1 }));
    await ana.get('/api/exchange-rate').expect(503);
  });

  it('serviciul este oprit: 503, dar restul aplicatiei merge', async () => {
    vi.stubGlobal('fetch', async () => { throw new Error('oprit'); });
    await ana.get('/api/exchange-rate').expect(503);
    await ana.get('/api/datasets').expect(200);
  });
});