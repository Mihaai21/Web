import express from 'express';
import { sequelize } from './models.js';    

const app = express();
const port = 3001;

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

await sequelize.sync();

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
