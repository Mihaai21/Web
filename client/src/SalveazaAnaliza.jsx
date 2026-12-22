import { useState } from 'react';
import { api } from './api.js';

export function SalveazaAnaliza({ setId, config, deModificat }) {
  const [nume, setNume] = useState(deModificat?.name ?? '');
  const [mesaj, setMesaj] = useState('');
  const [eroare, setEroare] = useState('');

  async function salveaza(event) {
    event.preventDefault();
    setMesaj('');
    setEroare('');
    try {
      if (deModificat) {
        await api(`/analyses/${deModificat.id}`, { method: 'PATCH', body: { name: nume, config } });
      } else {
        await api('/analyses', { method: 'POST', body: { name: nume, config, DatasetId: Number(setId) } });
      }
      setMesaj('Analiza a fost salvata. O gasesti in ecranul Analize.');
    } catch (err) {
      setEroare(err.message);
    }
  }

  return (
    <form className="card salvare" onSubmit={salveaza}>
      <label>
        Numele analizei{' '}
        <input value={nume} onChange={(e) => setNume(e.target.value)} maxLength={100} required />
      </label>
      <button>{deModificat ? 'Salveaza modificarile' : 'Salveaza analiza'}</button>
      {mesaj && <span role="status">{mesaj}</span>}
      {eroare && <span className="eroare" role="alert">{eroare}</span>}
    </form>
  );
}