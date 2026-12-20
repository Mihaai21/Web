import express from 'express';
import { Dataset, Record } from './models.js';
import { autentificat, doarRol } from './auth.js';
import { citesteFiltre, citestePaginare } from './filters.js';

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
// Middleware: gaseste setul si verifica daca utilizatorul il poate vedea
// Pentru analist, un set nepublicat pare ca nu exista (404)
async function gasesteSet(req, res, next) {
  const set = await Dataset.findByPk(req.params.id);
  const areVoie = set && (set.published || req.user.role === 'admin');
  if (!areVoie) {
    return res.status(404).json({ error: 'Setul de date nu exista' });
  }
  req.dataset = set;
  next();
}


datasetsRouter.get('/:id/records', gasesteSet, async (req, res) => {
  const filtre = citesteFiltre(req.query);
  if (filtre.eroare) return res.status(400).json({ error: filtre.eroare });

  const paginare = citestePaginare(req.query);
  if (paginare.eroare) return res.status(400).json({ error: paginare.eroare });

  const { page, limit, sort, order } = paginare;
  const { rows, count } = await Record.findAndCountAll({
    where: { ...filtre.where, DatasetId: req.dataset.id },
    order: [[sort, order], ['id', 'ASC']],
    limit,
    offset: (page - 1) * limit,
  });

  res.json({ records: rows, total: count, page, limit, pages: Math.ceil(count / limit) });
});