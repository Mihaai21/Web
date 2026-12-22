import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { login, PAROLA, pregatesteDate } from './helpers.js';

beforeAll(pregatesteDate);

describe('autentificare', () => {
  it('login corect: trimite datele si un cookie httpOnly, fara hash', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'ana@test.ro', password: PAROLA });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 1, email: 'ana@test.ro', role: 'analyst' });
    expect(res.headers['set-cookie'][0]).toContain('HttpOnly');
  });

  it('acelasi mesaj la parola gresita si la email inexistent', async () => {
    const parola = await request(app).post('/api/auth/login').send({ email: 'ana@test.ro', password: 'gresita' });
    const email = await request(app).post('/api/auth/login').send({ email: 'nimeni@test.ro', password: PAROLA });
    expect(parola.status).toBe(401);
    expect(email.status).toBe(401);
    expect(parola.body).toEqual(email.body);
  });

  it('date lipsa sau JSON stricat: 400', async () => {
    await request(app).post('/api/auth/login').send({ email: 'ana@test.ro' }).expect(400);
    await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{').expect(400);
  });

  it('fara login: 401 la toate rutele protejate', async () => {
    for (const ruta of ['/api/auth/me', '/api/datasets', '/api/analyses', '/api/exchange-rate']) {
      await request(app).get(ruta).expect(401);
    }
  });

  it('un token modificat este refuzat', async () => {
    await request(app).get('/api/auth/me').set('Cookie', 'token=fals').expect(401);
  });

  it('dupa logout nu mai are acces', async () => {
    const ana = await login('ana@test.ro');
    await ana.get('/api/auth/me').expect(200);
    await ana.post('/api/auth/logout').expect(200);
    await ana.get('/api/auth/me').expect(401);
  });
});