import { useState } from 'react';
import { api } from './api.js';
import { useApi } from './useApi.js';

const STARI = { draft: 'ciorna', submitted: 'trimisa', approved: 'aprobata', rejected: 'respinsa' };

function descrieFiltrele({ region, category, from, to }) {
  const parti = [region, category, from && `de la ${from}`, to && `pana la ${to}`];
  return parti.filter(Boolean).join(', ') || 'fara filtre';
}

export function Analize({ user, laDeschidere }) {
  const [eroare, setEroare] = useState('');
  const analize = useApi('/analyses');
  const seturi = useApi('/datasets');
  const esteAdmin = user.role === 'admin';

  async function executa(cale, optiuni) {
    setEroare('');
    try {
      await api(cale, optiuni);
    } catch (err) {
      setEroare(err.message);
    }
    analize.reincarca();
    seturi.reincarca();
  }

  const schimbaStarea = (analiza, actiune) => executa(`/analyses/${analiza.id}/${actiune}`, { method: 'POST' });
  const publica = (set) => executa(`/datasets/${set.id}`, { method: 'PATCH', body: { published: !set.published } });

  const eroareDeAratat = eroare || analize.eroare || seturi.eroare;

  return (
    <>
      <h1>Analize</h1>
      {eroareDeAratat && <p className="eroare" role="alert">{eroareDeAratat}</p>}
      {analize.seIncarca && <p className="mesaj">Se incarca...</p>}

      {analize.date && (
        <section className="card tabel">
          {analize.date.length === 0 ? (
            <p className="mesaj">{esteAdmin ? 'Nicio analiza trimisa.' : 'Nu ai salvat nicio analiza. Incepe din ecranul Explorare.'}</p>
          ) : (
            <table>
              <thead>
                <tr><th>Nume</th><th>Set</th><th>Filtre</th>{esteAdmin && <th>Autor</th>}<th>Stare</th><th>Actiuni</th></tr>
              </thead>
              <tbody>
                {analize.date.map((analiza) => (
                  <tr key={analiza.id}>
                    <td>{analiza.name}</td>
                    <td>{analiza.Dataset.name}</td>
                    <td>{descrieFiltrele(analiza.config)}</td>
                    {esteAdmin && <td>{analiza.User.email}</td>}
                    <td>{STARI[analiza.status]}</td>
                    <td className="actiuni">
                      <button onClick={() => laDeschidere(analiza)}>Deschide</button>
                      {/* Aratam doar actiunile permise; serverul le verifica oricum */}
                      {!esteAdmin && analiza.status === 'draft' && (
                        <button onClick={() => schimbaStarea(analiza, 'submit')}>Trimite</button>
                      )}
                      {esteAdmin && analiza.status === 'submitted' && (
                        <>
                          <button onClick={() => schimbaStarea(analiza, 'approve')}>Aproba</button>
                          <button onClick={() => schimbaStarea(analiza, 'reject')}>Respinge</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {esteAdmin && seturi.date && (
        <section className="card tabel">
          <h2>Seturi de date</h2>
          <table>
            <tbody>
              {seturi.date.map((set) => (
                <tr key={set.id}>
                  <td>{set.name}</td>
                  <td>{set.published ? 'publicat' : 'ascuns'}</td>
                  <td className="actiuni"><button onClick={() => publica(set)}>{set.published ? 'Ascunde' : 'Publica'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}