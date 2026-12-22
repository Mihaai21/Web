import express from 'express';

const app = express();
const port = 4000;

// rate = cati lei costa un euro (valoare fixa, doar pentru test)
app.get('/rates/EUR', (req, res) => {
  res.json({ currency: 'EUR', rate: 5.3488 });
});

app.listen(port, () => {
  console.log(`Simulatorul de curs ruleaza pe portul ${port}`);
});