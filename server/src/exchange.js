import express from 'express';
import { autentificat } from './auth.js';

const TIMP_MAXIM = 2000; // milisecunde

export async function citesteCursul() {
  const raspuns = await fetch(process.env.EXCHANGE_URL, { signal: AbortSignal.timeout(TIMP_MAXIM) });
  if (!raspuns.ok) throw new Error(`Serviciul a raspuns cu ${raspuns.status}`);

  // Nu avem incredere oarba in datele primite din afara
  const { rate } = await raspuns.json();
  if (typeof rate !== 'number' || rate <= 0) throw new Error('Serviciul a trimis un curs invalid');
  return rate;
}

export const exchangeRouter = express.Router();

exchangeRouter.get('/', autentificat, async (req, res) => {
  try {
    const rate = await citesteCursul();
    res.json({ currency: 'EUR', rate });
  } catch (err) {
    console.error('Curs valutar indisponibil:', err.message);
    res.status(503).json({ error: 'Cursul valutar nu este disponibil' });
  }
});