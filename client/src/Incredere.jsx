import { useEffect, useState } from 'react';
import { api } from './api.js';
import { intervalMedie } from './bootstrap.js';
import { calculInWorker } from './calculInWorker.js';

const asteapta = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function pornesteCronometrul() {
  let ultimul = performance.now();
  let blocaj = 0;
  const verifica = () => {
    const acum = performance.now();
    blocaj = Math.max(blocaj, acum - ultimul);
    ultimul = acum;
  };
  const id = setInterval(verifica, 10);
  return () => {
    verifica();
    clearInterval(id);
    return blocaj;
  };
}

function Ceas() {
  const [secunde, setSecunde] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSecunde((s) => s + 0.1), 100);
    return () => clearInterval(id);
  }, []);
  return <span className="numar">{secunde.toFixed(1)} s</span>;
}

export function Incredere({ cale, formatSuma }) {
  const [rezultate, setRezultate] = useState([]);
  const [lucreaza, setLucreaza] = useState(false);
  const [eroare, setEroare] = useState('');

  async function calculeaza(mod, functie) {
    setLucreaza(true);
    setEroare('');
    try {
      const valori = await api(cale);
      if (valori.length === 0) throw new Error('Nicio vanzare nu respecta filtrele');
      await asteapta(100);

      const opresteCronometrul = pornesteCronometrul();
      const start = performance.now();
      const interval = await functie(valori);
      const durata = performance.now() - start;
      const blocaj = opresteCronometrul();

      setRezultate((vechi) => [...vechi, { mod, ...interval, durata, blocaj }]);
    } catch (err) {
      setEroare(err.message);
    }
    setLucreaza(false);
  }

  return (
    <section className="card tabel">
      <h2>Vanzarea medie, cu interval de incredere 95%</h2>
      <p>Ceasul arata daca pagina raspunde: <Ceas /></p>
      <p className="actiuni">
        <button disabled={lucreaza} onClick={() => calculeaza('Firul principal', intervalMedie)}>Calculeaza pe firul principal</button>
        <button disabled={lucreaza} onClick={() => calculeaza('Web Worker', calculInWorker)}>Calculeaza in Web Worker</button>
      </p>
      {lucreaza && <p role="status">Se calculeaza...</p>}
      {eroare && <p className="eroare" role="alert">{eroare}</p>}

      {rezultate.length > 0 && (
        <table>
          <thead>
            <tr><th>Unde</th><th className="numar">Medie</th><th className="numar">Interval</th><th className="numar">Durata</th><th className="numar">Pagina blocata</th></tr>
          </thead>
          <tbody>
            {rezultate.map((r, i) => (
              <tr key={i}>
                <td>{r.mod}</td>
                <td className="numar">{formatSuma(r.medie)}</td>
                <td className="numar">{formatSuma(r.minim)} - {formatSuma(r.maxim)}</td>
                <td className="numar">{r.durata.toFixed(0)} ms</td>
                <td className="numar">{r.blocaj.toFixed(0)} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
