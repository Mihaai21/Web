import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { app } from '../src/app.js';
import { Dataset, Record, sequelize, User } from '../src/models.js';

export const PAROLA = randomUUID();

export async function pregatesteDate() {
  if (process.env.DB_FILE !== ':memory:') throw new Error('Testele ruleaza doar pe baza de date din memorie');
  await sequelize.sync({ force: true });

  const passwordhash = await bcrypt.hash(PAROLA, 4);
  await User.bulkCreate([
    { email: 'ana@test.ro', passwordhash, role: 'analyst' },
    { email: 'dan@test.ro', passwordhash, role: 'analyst' },
    { email: 'admin@test.ro', passwordhash, role: 'admin' },
  ]);

  await Dataset.bulkCreate([
    { id: 1, name: 'Publicat', published: true },
    { id: 2, name: 'Ascuns', published: false },
  ]);

  const vanzari = [];
  for (let i = 0; i < 120; i++) {
    vanzari.push({
      DatasetId: 1,
      date: `2025-0${(i % 3) + 1}-15`,
      region: i % 2 === 0 ? 'Cluj' : 'Iasi',
      category: 'Casa',
      product: 'Lampa',
      quantity: 1,
      unitPrice: 10,
      amount: 10,
    });
  }
  await Record.bulkCreate(vanzari);
}

export async function login(email) {
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send({ email, password: PAROLA }).expect(200);
  return agent;
}