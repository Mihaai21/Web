import { fileURLToPath } from 'node:url';
import express from 'express';
import { app } from './app.js';
import { sequelize } from './models.js';

const port = process.env.PORT ?? 3001;

await sequelize.sync();

app.use(express.static(fileURLToPath(new URL('../../client/dist', import.meta.url))));

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});