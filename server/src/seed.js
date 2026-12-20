import bcrypt from 'bcryptjs';
import {sequelize, Dataset, Record, User, Analysis} from './models.js';

let seed=12345;

function aleator() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647; // numar intre 0 si 1
}

function alege(lista){
  const index = Math.floor(aleator() * lista.length);
 return lista[index];
}

function intreg(min, max) {
  return min + Math.floor(aleator() * (max - min + 1));
}

const regiuni = ['Bucuresti', 'Cluj', 'Iasi', 'Timisoara', 'Constanta', 'Brasov'
];
const produse = {
  Electronice: [['Telefon', 1500], ['Laptop', 3500], ['Casti', 250]],
  Alimente: [['Cafea', 40], ['Ciocolata', 8], ['Ulei', 12]],
  Imbracaminte: [['Tricou', 60], ['Blugi', 180], ['Geaca', 400]],
  Casa: [['Lampa', 120], ['Covor', 300], ['Perna', 50]],
};
const categorii = Object.keys(produse);

function genereazaVanzare(datasetId, an) {
  const categorie = alege(categorii);
  const [produs, pretBaza] = alege(produse[categorie]);
  const quantity = intreg(1, 10);
  const unitPrice = Math.round(pretBaza * (0.8 + aleator() * 0.4) * 100) / 100;
  const luna = String(intreg(1, 12)).padStart(2, '0');
  const zi = String(intreg(1, 28)).padStart(2, '0');
  return {
    DatasetId: datasetId,
    date: `${an}-${luna}-${zi}`,
    region: alege(regiuni),
    category: categorie,
    product: produs,
    quantity,
    unitPrice,
    amount: Math.round(quantity * unitPrice * 100) / 100,
  };
}

async function adaugaVanzari(dataset, numar, an) {
  const lot = 1000;
  for (let i = 0; i < numar; i += lot) {
    const randuri = [];
    for (let j = 0; j < lot && i + j < numar; j++) {
      randuri.push(genereazaVanzare(dataset.id, an));
    }
    await Record.bulkCreate(randuri);
  }
}


console.time('Durata seed');
await sequelize.sync({ force: true }); 
// Conturile de test: parolele vin din .env, in baza de date ajunge doar hash-ul
await User.create({
  email: 'analist@test.ro',
  passwordhash: await bcrypt.hash(process.env.ANALYST_PASSWORD, 10),
  role: 'analyst',
});
await User.create({
  email: 'admin@test.ro',
  passwordhash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
  role: 'admin',
});

const principal = await Dataset.create({
  name: 'Vanzari retail 2025',
  description: 'Vanzari dintr-un lant de magazine, pe regiuni si categorii',
  published: true,
});
const inLucru = await Dataset.create({
  name: 'Vanzari retail 2026',
  description: 'Set in pregatire, vizibil doar pentru administrator',
  published: false,
});

await adaugaVanzari(principal, 100000, 2025);
await adaugaVanzari(inLucru, 1000, 2026);

console.log('Seturi de date:', await Dataset.count());
console.log('Vanzari generate:', await Record.count());
console.timeEnd('Durata seed');
await sequelize.close();