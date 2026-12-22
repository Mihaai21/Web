import { useEffect, useState } from 'react';
import { api } from './api.js';

export function useApi(cale) {
  const [stare, setStare] = useState({ cale: null, date: null, eroare: '' });
  const [versiune, setVersiune] = useState(0);

  useEffect(() => {
    if (!cale) return;
    let activ = true;
    api(cale)
      .then((date) => activ && setStare({ cale, date, eroare: '' }))
      .catch((err) => activ && setStare({ cale, date: null, eroare: err.message }));
    return () => {
      activ = false;
    };
  }, [cale, versiune]);

  const reincarca = () => setVersiune((v) => v + 1);
  return { date: stare.date, eroare: stare.eroare, seIncarca: stare.cale !== cale, reincarca };
}