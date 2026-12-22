import { app } from './app.js';
import { sequelize } from './models.js';

const port = process.env.PORT ?? 3001;

await sequelize.sync();

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});