import { beforeAll, describe, expect, it } from 'vitest';
import { login, pregatesteDate } from './helpers.js';

let ana;
let admin;

beforeAll(async () => {
  await pregatesteDate();
  ana = await login('ana@test.ro');
  admin = await login('admin@test.ro');
});

describe('catalog si roluri', () => {
  it('analistul vede doar seturile publicate, adminul pe toate', async () => {
    expect((await ana.get('/api/datasets')).body).toHaveLength(1);
    expect((await admin.get('/api/datasets')).body).toHaveLength(2);
  });

  it('un set ascuns pare inexistent pentru analist', async () => {
    for (const ruta of ['records', 'summary', 'export', 'amounts']) {
      await ana.get(`/api/datasets/2/${ruta}`).expect(404);
    }
    await admin.get('/api/datasets/2/records').expect(200);
  });

  it('doar adminul poate publica', async () => {
    await ana.patch('/api/datasets/2').send({ published: true }).expect(403);
    await admin.patch('/api/datasets/2').send({ published: 'da' }).expect(400);
    await admin.patch('/api/datasets/99').send({ published: true }).expect(404);
    const res = await admin.patch('/api/datasets/2').send({ published: false });
    expect(res.status).toBe(200);
    expect(res.body.published).toBe(false);
  });
});

describe('lista de vanzari', () => {
  it('INVARIANTA: paginile, puse cap la cap, contin fiecare vanzare o singura data', async () => {
    const iduri = [];
    let pagini = 1;

    for (let pagina = 1; pagina <= pagini; pagina++) {
      const { body } = await ana.get(`/api/datasets/1/records?sort=amount&limit=7&page=${pagina}`);
      pagini = body.pages;
      iduri.push(...body.records.map((vanzare) => vanzare.id));
    }
    expect(iduri).toHaveLength(120);
    expect(new Set(iduri).size).toBe(120); 
  });

  it('aplica filtrele', async () => {
    const { body } = await ana.get('/api/datasets/1/records?region=Cluj&from=2025-01-01&to=2025-01-31');
    expect(body.total).toBe(20);
    expect(body.records.every((v) => v.region === 'Cluj' && v.date === '2025-01-15')).toBe(true);
  });

  it('parametri gresiti: 400', async () => {
    for (const ruta of ['records?page=0', 'records?from=ieri', 'summary?groupBy=parola', 'summary?from=ieri', 'export?sort=parola', 'export?from=ieri', 'amounts?from=ieri']) {
      await ana.get(`/api/datasets/1/${ruta}`).expect(400);
    }
  });
});

describe('totaluri si export', () => {
  it('totalurile aduna toate vanzarile, oricum le-am grupa', async () => {
    for (const groupBy of ['region', 'category', 'month']) {
      const { body } = await ana.get(`/api/datasets/1/summary?groupBy=${groupBy}`);
      expect(body.grupuri.reduce((total, grup) => total + grup.numar, 0)).toBe(120);
      expect(body.grupuri.reduce((total, grup) => total + grup.suma, 0)).toBe(1200);
    }
  });

  it('exportul CSV are antet si toate vanzarile filtrate', async () => {
    const res = await ana.get('/api/datasets/1/export?region=Cluj');
    expect(res.headers['content-type']).toContain('text/csv');
    const linii = res.text.trim().split('\n');
    expect(linii[0]).toBe('"date","region","category","product","quantity","unitPrice","amount"');
    expect(linii).toHaveLength(61); 
  });

  it('sumele pentru calculul din browser respecta filtrele', async () => {
    const { body } = await ana.get('/api/datasets/1/amounts?region=Cluj');
    expect(body).toHaveLength(60);
    expect(body.every((suma) => suma === 10)).toBe(true);
  });
});
