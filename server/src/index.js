import express from 'express';
import { sequelize } from './models.js';    
import cookieParser from 'cookie-parser';
import { authRouter } from './auth.js';
import { datasetsRouter } from './datasets.js';
import { analysesRouter } from './analyses.js';
import { exchangeRouter } from './exchange.js';

const app = express();
const port = 3001;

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
  // Daca raspunsul a inceput deja (la export), nu mai putem trimite JSON
  if (res.headersSent) return next(err);
  const status = err.status ?? 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Eroare interna' : 'Cerere invalida' });
});

await sequelize.sync();

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
