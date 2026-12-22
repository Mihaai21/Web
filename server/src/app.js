import express from 'express';
import cookieParser from 'cookie-parser';
import { authRouter } from './auth.js';
import { datasetsRouter } from './datasets.js';
import { analysesRouter } from './analyses.js';
import { exchangeRouter } from './exchange.js';

export const app = express();

app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/datasets', datasetsRouter);
app.use('/api/analyses', analysesRouter);
app.use('/api/exchange-rate', exchangeRouter);

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status ?? 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Eroare interna' : 'Cerere invalida' });
});