import express from 'express';
import { Dataset, Record } from './models.js';
import { autentificat, doarRol } from './auth.js';
import { citesteFiltre, citestePaginare } from './filters.js';
import { col, fn } from 'sequelize';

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
    order: [[sort, order], ['id', order]],
    limit,
    offset: (page - 1) * limit,
  });

  res.json({ records: rows, total: count, page, limit, pages: Math.ceil(count / limit) });
});

const GRUPARI = {
  region: col('region'),
  category: col('category'),
  month: fn('substr', col('date'), 1, 7),
};

datasetsRouter.get('/:id/summary', gasesteSet, async (req, res) => {
  const filtre = citesteFiltre(req.query);
  if (filtre.eroare) return res.status(400).json({ error: filtre.eroare });

  const groupBy = req.query.groupBy ?? 'month';
  if (!Object.hasOwn(GRUPARI, groupBy)) {
    return res.status(400).json({ error: 'groupBy trebuie sa fie region, category sau month' });
  }

  const grupuri = await Record.findAll({
    where: { ...filtre.where, DatasetId: req.dataset.id },
    attributes: [
      [GRUPARI[groupBy], 'grup'],
      [fn('COUNT', col('id')), 'numar'],
      [fn('ROUND', fn('SUM', col('amount')), 2), 'suma'],
    ],
    group: ['grup'],
    order: [['grup', 'ASC']],
    raw: true,
  });
  res.json({ groupBy, grupuri });
});

const COLOANE_CSV = ['date', 'region', 'category', 'product', 'quantity', 'unitPrice', 'amount'];
const LOT_EXPORT = 5000;

function randCsv(valori) {
  return valori.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(',') + '\n';
}

datasetsRouter.get('/:id/export', gasesteSet, async (req, res) => {
  const filtre = citesteFiltre(req.query);
  if (filtre.eroare) return res.status(400).json({ error: filtre.eroare });

  const paginare = citestePaginare(req.query);
  if (paginare.eroare) return res.status(400).json({ error: paginare.eroare });

  res.attachment('vanzari.csv'); 
  res.write(randCsv(COLOANE_CSV));

  let offset = 0;
  let randuri;
  do {
    randuri = await Record.findAll({
      where: { ...filtre.where, DatasetId: req.dataset.id },
      order: [[paginare.sort, paginare.order], ['id', paginare.order]],
      limit: LOT_EXPORT,
      offset,
      raw: true,
    });
    for (const rand of randuri) {
      res.write(randCsv(COLOANE_CSV.map((coloana) => rand[coloana])));
    }
    offset += LOT_EXPORT;
  } while (randuri.length === LOT_EXPORT && !res.destroyed);

  res.end();
});

datasetsRouter.get('/:id/amounts', gasesteSet, async (req, res) => {
  const filtre = citesteFiltre(req.query);
  if (filtre.eroare) return res.status(400).json({ error: filtre.eroare });

  const randuri = await Record.findAll({
    where: { ...filtre.where, DatasetId: req.dataset.id },
    attributes: ['amount'],
    order: [['id', 'ASC']],
    raw: true,
  });
  res.json(randuri.map((rand) => rand.amount));
});
