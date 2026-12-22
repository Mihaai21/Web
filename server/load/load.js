import { execFileSync, fork } from 'node:child_process';
import autocannon from 'autocannon';

const NIVELURI = [5, 20, 50];
const DURATA = 20;
const URL = 'http://localhost:3201';
const env = {
  ...process.env,
  PORT: '3201',
  DB_FILE: 'load.sqlite',
  NODE_ENV: 'production',
  JWT_SECRET: 'secret-folosit-doar-la-teste',
  ANALYST_PASSWORD: 'analist-load',
  ADMIN_PASSWORD: 'admin-load',
  EXCHANGE_URL: 'http://localhost:4999/rates/EUR',
};

const REGIUNI = ['Brasov', 'Bucuresti', 'Cluj', 'Constanta', 'Iasi', 'Timisoara'];
const CATEGORII = ['Alimente', 'Casa', 'Electronice', 'Imbracaminte'];

let samanta = 2026;
function aleator() {
  samanta = (samanta * 16807) % 2147483647;
  return samanta / 2147483647;
}
const alege = (lista) => lista[Math.floor(aleator() * lista.length)];

let numarAnaliza = 0;
function alegeCererea() {
  const zar = aleator();
  if (zar < 0.5) {
    return { tip: 'lista filtrata', path: `/api/datasets/1/records?region=${alege(REGIUNI)}&category=${alege(CATEGORII)}&limit=20` };
  }
  if (zar < 0.75) {
    const pagina = 1 + Math.floor(aleator() * 5000);
    return { tip: 'pagina sortata', path: `/api/datasets/1/records?sort=${alege(['date', 'amount'])}&order=desc&page=${pagina}&limit=20` };
  }
  if (zar < 0.95) {
    return { tip: 'totaluri', path: `/api/datasets/1/summary?groupBy=${alege(['month', 'region', 'category'])}` };
  }
  numarAnaliza += 1;
  return {
    tip: 'salvare analiza',
    method: 'POST',
    path: '/api/analyses',
    body: JSON.stringify({ name: `Analiza ${numarAnaliza}`, DatasetId: 1, config: { region: 'Cluj' } }),
  };
}

function percentila(valori, p) {
  const sortate = [...valori].sort((a, b) => a - b);
  return sortate[Math.max(0, Math.ceil(sortate.length * p) - 1)] ?? 0;
}

async function autentificare() {
  const res = await fetch(`${URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'analist@test.ro', password: env.ANALYST_PASSWORD }),
  });
  if (!res.ok) throw new Error(`Login esuat: ${res.status}`);
  return res.headers.get('set-cookie').split(';')[0];
}

async function ruleaza(utilizatori, cookie, durata = DURATA) {
  const raspunsuri = [];
  let tipCurent;
  const test = autocannon({
    url: URL,
    connections: utilizatori,
    connectionRate: 1,
    duration: durata,
    requests: [{
      setupRequest: (cerere, context) => {
        const { tip, ...aleasa } = alegeCererea();
        context.tip = tip;
        return { ...cerere, method: 'GET', body: undefined, ...aleasa, headers: { cookie, 'content-type': 'application/json' } };
      },
      onResponse: (status, body, context) => {
        tipCurent = context.tip;
      },
    }],
  });
  test.on('response', (client, status, bytes, durataMs) => raspunsuri.push({ tip: tipCurent, status, durataMs }));
  const { errors, timeouts } = await test;
  return { raspunsuri, esuate: errors + timeouts };
}

console.log('Pregatesc baza de date load.sqlite...');
execFileSync(process.execPath, ['src/seed.js'], { env });

const server = fork('src/index.js', { env, execArgv: ['--import', './load/resurse.js'], silent: true });
let probe = [];
server.on('message', (proba) => probe.push(proba));

try {
  for (let i = 0; ; i++) {
    const pornit = await fetch(`${URL}/api/health`).then((res) => res.ok, () => false);
    if (pornit) break;
    if (i === 50) throw new Error('Serverul nu a pornit');
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  const cookie = await autentificare();
  await ruleaza(5, cookie, 3);

  const rezumat = [];
  const peTipuri = {};
  for (const utilizatori of NIVELURI) {
    console.log(`Testez cu ${utilizatori} utilizatori, ${DURATA} secunde...`);
    probe = [];
    const { raspunsuri, esuate } = await ruleaza(utilizatori, cookie);
    const durate = raspunsuri.map((r) => r.durataMs);
    const erori = raspunsuri.filter((r) => r.status >= 400).length + esuate;
    rezumat.push({
      utilizatori,
      cereri: raspunsuri.length,
      'cereri/s': (raspunsuri.length / DURATA).toFixed(1),
      'p50 ms': percentila(durate, 0.5).toFixed(0),
      'p95 ms': percentila(durate, 0.95).toFixed(0),
      'erori %': ((100 * erori) / (raspunsuri.length + esuate)).toFixed(2),
      'CPU mediu %': (probe.reduce((total, p) => total + p.cpu, 0) / probe.length).toFixed(0),
      'memorie MB': Math.max(...probe.map((p) => p.memorie)).toFixed(0),
    });
    for (const { tip, durataMs } of raspunsuri) {
      ((peTipuri[tip] ??= {})[utilizatori] ??= []).push(durataMs);
    }
  }

  console.log('\nRezultate pe niveluri (CPU: 100% = un nucleu)');
  console.table(rezumat);
  console.log('p95 in ms, pe tip de cerere');
  console.table(Object.fromEntries(Object.entries(peTipuri).map(([tip, niveluri]) => [
    tip,
    Object.fromEntries(Object.entries(niveluri).map(([n, durate]) => [`${n} utilizatori`, percentila(durate, 0.95).toFixed(0)])),
  ])));
} finally {
  server.kill();
}
