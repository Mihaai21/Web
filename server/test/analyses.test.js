import { beforeEach, describe, expect, it } from 'vitest';
import { login, pregatesteDate } from './helpers.js';

const ANALIZA = { name: 'Cluj', DatasetId: 1, config: { region: 'Cluj' } };

let ana;
let dan;
let admin;
let adresa;

beforeEach(async () => {
  await pregatesteDate();
  ana = await login('ana@test.ro');
  dan = await login('dan@test.ro');
  admin = await login('admin@test.ro');
  const { body } = await ana.post('/api/analyses').send(ANALIZA).expect(201);
  adresa = `/api/analyses/${body.id}`;
});

describe('salvarea analizelor', () => {
  it('analiza noua este draft si apare doar la autor', async () => {
    expect((await ana.get('/api/analyses')).body[0]).toMatchObject({ name: 'Cluj', status: 'draft' });
    expect((await dan.get('/api/analyses')).body).toEqual([]);
    expect((await admin.get('/api/analyses')).body).toEqual([]);
  });

  it('INVARIANTA: numele este unic pentru acelasi utilizator', async () => {
    await ana.post('/api/analyses').send(ANALIZA).expect(409);
    await dan.post('/api/analyses').send(ANALIZA).expect(201);
  });

  it('date gresite: 400, set ascuns: 404, admin: 403', async () => {
    await ana.post('/api/analyses').send({ ...ANALIZA, name: ' ' }).expect(400);
    await ana.post('/api/analyses').send({ ...ANALIZA, name: 'x', DatasetId: '1' }).expect(400);
    await ana.post('/api/analyses').send({ ...ANALIZA, name: 'x', config: { from: 'ieri' } }).expect(400);
    await ana.post('/api/analyses').send({ ...ANALIZA, name: 'x', config: { region: 5 } }).expect(400);
    await ana.post('/api/analyses').send({ ...ANALIZA, name: 'x', DatasetId: 2 }).expect(404);
    await admin.post('/api/analyses').send(ANALIZA).expect(403);
  });

  it('doar autorul o poate modifica, si doar cat este draft', async () => {
    await dan.patch(adresa).send(ANALIZA).expect(404);
    await ana.patch(adresa).send({ ...ANALIZA, name: '' }).expect(400);
    const res = await ana.patch(adresa).send({ ...ANALIZA, name: 'Cluj 2' }).expect(200);
    expect(res.body.name).toBe('Cluj 2');
    await ana.post(`${adresa}/submit`).expect(200);
    await ana.patch(adresa).send(ANALIZA).expect(409);
  });
});

describe('aprobarea', () => {
  it('drumul complet: draft, submitted, approved', async () => {
    await admin.post(`${adresa}/approve`).expect(409); 
    await ana.post(`${adresa}/submit`).expect(200);
    await ana.post(`${adresa}/approve`).expect(403); 
    const res = await admin.post(`${adresa}/approve`).expect(200);
    expect(res.body.status).toBe('approved');
    await admin.post(`${adresa}/reject`).expect(409); 
  });

  it('INVARIANTA: doua decizii simultane, reuseste una singura', async () => {
    await ana.post(`${adresa}/submit`).expect(200);

    const raspunsuri = await Promise.all([
      admin.post(`${adresa}/approve`),
      admin.post(`${adresa}/reject`),
    ]);
    expect(raspunsuri.map((res) => res.status).sort()).toEqual([200, 409]);
  });
});