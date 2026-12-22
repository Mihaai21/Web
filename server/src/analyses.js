
import express from 'express';
import { UniqueConstraintError } from 'sequelize';
import { Analysis, Dataset, User } from './models.js';
import { autentificat, doarRol } from './auth.js';
import { citesteFiltre, citestePaginare } from './filters.js';
import { poateTrece } from './states.js';


export const analysesRouter = express.Router();

analysesRouter.use(autentificat);


function citesteAnaliza(body) {
  const { name, config } = body ?? {};
  if (typeof name !== 'string' || name.trim() === '' || name.length > 100) {
    return { eroare: 'Numele trebuie sa aiba intre 1 si 100 de caractere' };
  }


  const { region, category, from, to, sort, order } = config ?? {};
  const campuri = { region, category, from, to, sort, order };
  for (const valoare of Object.values(campuri)) {
    if (valoare !== undefined && typeof valoare !== 'string') {
      return { eroare: 'Filtrele trebuie sa fie texte' };
    }
  }


  const eroare = citesteFiltre(campuri).eroare ?? citestePaginare(campuri).eroare;
  if (eroare) return { eroare };

  return { name: name.trim(), config: campuri };
}


async function gasesteAnaliza(req, res, next) {
  const analiza = await Analysis.findByPk(req.params.id);
  const areVoie = analiza && (req.user.role === 'admin' || analiza.UserId === req.user.id);
  if (!areVoie) return res.status(404).json({ error: 'Analiza nu exista' });
  req.analiza = analiza;
  next();
}


analysesRouter.patch('/:id', doarRol('analyst'), gasesteAnaliza, async (req, res) => {
  const { eroare, name, config } = citesteAnaliza(req.body);
  if (eroare) return res.status(400).json({ error: eroare });


  const [modificate] = await Analysis.update(
    { name, config },
    { where: { id: req.analiza.id, status: 'draft' } },
  );
  if (modificate === 0) {
    return res.status(409).json({ error: 'Doar o analiza draft poate fi modificata' });
  }
  res.json(await req.analiza.reload());
});


function schimbaStarea(stareNoua) {
  return async (req, res) => {
    const stareVeche = req.analiza.status;
    if (!poateTrece(stareVeche, stareNoua)) {
      return res.status(409).json({ error: `Nu se poate trece din ${stareVeche} in ${stareNoua}` });
    }


    const [modificate] = await Analysis.update(
      { status: stareNoua },
      { where: { id: req.analiza.id, status: stareVeche } },
    );
    if (modificate === 0) {
      return res.status(409).json({ error: 'Starea a fost schimbata intre timp' });
    }
    res.json(await req.analiza.reload());
  };
}

analysesRouter.post('/:id/submit', doarRol('analyst'), gasesteAnaliza, schimbaStarea('submitted'));
analysesRouter.post('/:id/approve', doarRol('admin'), gasesteAnaliza, schimbaStarea('approved'));
analysesRouter.post('/:id/reject', doarRol('admin'), gasesteAnaliza, schimbaStarea('rejected'));

analysesRouter.get('/', async (req, res) => {
  const unde = req.user.role === 'admin'
    ? { status: ['submitted', 'approved', 'rejected'] }
    : { UserId: req.user.id };
  const analize = await Analysis.findAll({
    where: unde,
    include: [{ model: User, attributes: ['email'] }, { model: Dataset, attributes: ['name'] }],
    order: [['id', 'DESC']],
  });
  res.json(analize);
});


analysesRouter.post('/', doarRol('analyst'), async (req, res) => {
  const { eroare, name, config } = citesteAnaliza(req.body);
  if (eroare) return res.status(400).json({ error: eroare });

  const { DatasetId } = req.body;
  if (!Number.isInteger(DatasetId)) {
    return res.status(400).json({ error: 'DatasetId trebuie sa fie un numar intreg' });
  }
  const set = await Dataset.findByPk(DatasetId);
  if (!set || !set.published) {
    return res.status(404).json({ error: 'Setul de date nu exista' });
  }

  const analiza = await Analysis.create({ name, config, DatasetId, UserId: req.user.id });
  res.status(201).json(analiza);
});


analysesRouter.use((err, req, res, next) => {
  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({ error: 'Ai deja o analiza cu acest nume' });
  }
  next(err);
});