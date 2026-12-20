import express from 'express';
import { Dataset } from './models.js';
import { autentificat, doarRol } from './auth.js';

export const datasetsRouter = express.Router();

datasetsRouter.use(autentificat);

datasetsRouter.get('/', async (req, res) => {
  const filtru = req.user.role === 'admin' ? {} : { published: true };
  const seturi = await Dataset.findAll({ where: filtru, order: [['id', 'ASC']] });
  res.json(seturi);
});


datasetsRouter.patch('/:id', doarRol('admin'), async (req, res) => {
  const { published } = req.body ?? {};
  if (typeof published !== 'boolean') {
    return res.status(400).json({ error: 'Campul published trebuie sa fie true sau false' });
  }

  const set = await Dataset.findByPk(req.params.id);
  if (!set) {
    return res.status(404).json({ error: 'Setul de date nu exista' });
  }

  await set.update({ published });
  res.json(set);
});