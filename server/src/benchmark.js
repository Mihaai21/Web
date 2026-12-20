import { sequelize, Record } from './models.js';

const INDEXURI = ['idx_records_data', 'idx_records_suma', 'idx_records_filtre'];
const REPETARI = 20;

// Aceleasi interogari pe care le face ruta /records
const interogari = {
  'Prima pagina, sortata dupa data': {
    where: { DatasetId: 1 },
    order: [['date', 'ASC'], ['id', 'ASC']],
    limit: 50,
  },
  'Filtru regiune + categorie': {
    where: { DatasetId: 1, region: 'Cluj', category: 'Electronice' },
    order: [['date', 'ASC'], ['id', 'ASC']],
    limit: 50,
  },
  'Ultima pagina (offset mare)': {
    where: { DatasetId: 1 },
    order: [['date', 'ASC'], ['id', 'ASC']],
    limit: 50,
    offset: 99950,
  },
  'Sortare dupa suma': {
    where: { DatasetId: 1 },
    order: [['amount', 'DESC'], ['id', 'ASC']],
    limit: 50,
  },
};

async function masoara(optiuni) {
  let sql = '';
  const retineSql = (text) => { sql = text.replace(/^Executing \(.*?\): /, ''); };
  await Record.findAll({ ...optiuni, logging: retineSql });

  const timpi = [];
  for (let i = 0; i < REPETARI; i++) {
    const start = performance.now();
    await Record.findAll(optiuni);
    timpi.push(performance.now() - start);
  }
  timpi.sort((a, b) => a - b);
  const mediana = timpi[Math.floor(REPETARI / 2)];

  // Intrebam baza de date cum executa interogarea
  const [plan] = await sequelize.query(`EXPLAIN QUERY PLAN ${sql}`);
  return { mediana, plan: plan.map((pas) => pas.detail).join(' + ') };
}

async function ruleaza(titlu) {
  console.log(`\n=== ${titlu} ===`);
  for (const [nume, optiuni] of Object.entries(interogari)) {
    const { mediana, plan } = await masoara(optiuni);
    console.log(`${nume}: ${mediana.toFixed(1)} ms`);
    console.log(`   plan: ${plan}`);
  }
}

for (const nume of INDEXURI) await sequelize.query(`DROP INDEX IF EXISTS ${nume}`);
await ruleaza('FARA indexuri');

await Record.sync();
await ruleaza('CU indexuri');

await sequelize.close();