import { useState } from 'react';
import { Grafic } from './Grafic.jsx';
import { useApi } from './useApi.js';
import { Incredere } from './Incredere.jsx';
import { SalveazaAnaliza } from './SalveazaAnaliza.jsx';

const REGIUNI = ['Brasov', 'Bucuresti', 'Cluj', 'Constanta', 'Iasi', 'Timisoara'];
const CATEGORII = ['Alimente', 'Casa', 'Electronice', 'Imbracaminte'];
const FARA_FILTRE = { region: '', category: '', from: '', to: '' };

export function Explorare({ user, analiza }) {    
  const { sort: sortSalvat = 'date', order: orderSalvat = 'asc', ...filtreSalvate } = analiza?.config ?? {};
  const [setAles, setSetAles] = useState(analiza?.DatasetId ?? '');
  const [filtre, setFiltre] = useState({ ...FARA_FILTRE, ...filtreSalvate });
  const [sortare, setSortare] = useState(`${sortSalvat}-${orderSalvat}`);
  const [pagina, setPagina] = useState(1);
  const [grupare, setGrupare] = useState('month');
  const [inEuro, setInEuro] = useState(false);

  const seturi = useApi('/datasets');
  const curs = useApi('/exchange-rate');

  const setId = setAles || seturi.date?.[0]?.id;

  const completate = Object.entries(filtre).filter(([, valoare]) => valoare);
  const parametri = new URLSearchParams(completate).toString();
  const [sort, order] = sortare.split('-');

  const baza = `/datasets/${setId}`;
  const vanzari = useApi(setId ? `${baza}/records?${parametri}&sort=${sort}&order=${order}&page=${pagina}&limit=20` : null);
  const totaluri = useApi(setId ? `${baza}/summary?${parametri}&groupBy=${grupare}` : null);

  function schimbaFiltru(event) {
    setFiltre({ ...filtre, [event.target.name]: event.target.value });
    setPagina(1); }

  const euro = inEuro && curs.date;
  function formatSuma(lei) {
    const suma = euro ? lei / curs.date.rate : lei;
    return suma.toLocaleString('ro-RO', { style: 'currency', currency: euro ? 'EUR' : 'RON' });
  }

  if (seturi.eroare) return <p className="eroare" role="alert">{seturi.eroare}</p>;
  if (seturi.seIncarca) return <p className="mesaj">Se incarca...</p>;
  if (!setId) return <p className="mesaj">Nu exista niciun set publicat.</p>;

  const eroare = vanzari.eroare || totaluri.eroare; 
  const esteAnalist = user.role === 'analyst';
  const deModificat = esteAnalist && analiza?.status === 'draft' ? analiza : null;

  return (
    <>
      <h1>{analiza ? `Analiza: ${analiza.name}` : 'Explorare'}</h1>

      <section className="card filtre">
        <label>
          Set de date
                <select value={setId} disabled={Boolean(deModificat)} onChange={(e) => { setSetAles(e.target.value); setPagina(1); }}>
            {seturi.date.map((set) => <option key={set.id} value={set.id}>{set.name}</option>)}
          </select>
        </label>
        <label>
          Regiune
          <select name="region" value={filtre.region} onChange={schimbaFiltru}>
            <option value="">Toate</option>
            {REGIUNI.map((regiune) => <option key={regiune}>{regiune}</option>)}
          </select>
        </label>
        <label>
          Categorie
          <select name="category" value={filtre.category} onChange={schimbaFiltru}>
            <option value="">Toate</option>
            {CATEGORII.map((categorie) => <option key={categorie}>{categorie}</option>)}
          </select>
        </label>
        <label>
          De la
          <input type="date" name="from" value={filtre.from} onChange={schimbaFiltru} />
        </label>
        <label>
          Pana la
          <input type="date" name="to" value={filtre.to} onChange={schimbaFiltru} />
        </label>
        <button onClick={() => { setFiltre(FARA_FILTRE); setPagina(1); }}>Sterge filtrele</button>
      </section>

            {esteAnalist && (
        <SalveazaAnaliza setId={setId} config={{ ...Object.fromEntries(completate), sort, order }} deModificat={deModificat} />
      )}

      <label className="bifa">
        <input type="checkbox" checked={inEuro} disabled={!curs.date} onChange={(e) => setInEuro(e.target.checked)} />
        Arata sumele in euro
      </label>
      {curs.eroare && <p className="eroare" role="alert">{curs.eroare}. Sumele raman in lei.</p>}

      {eroare && <p className="eroare" role="alert">{eroare}</p>}

      {totaluri.date && (
        <section className="card">
          <div className="titlu">
            <h2>Total vanzari</h2>
            <label>
              Grupeaza dupa{' '}
              <select value={grupare} onChange={(e) => setGrupare(e.target.value)}>
                <option value="month">luna</option>
                <option value="region">regiune</option>
                <option value="category">categorie</option>
              </select>
            </label>
          </div>
          <Grafic grupuri={totaluri.date.grupuri} formatSuma={formatSuma} />
        </section>
      )}

      <Incredere key={`${setId}?${parametri}`} cale={`${baza}/amounts?${parametri}`} formatSuma={formatSuma} />

      {vanzari.date && (
        <section className="card">
          <div className="titlu">
            <h2>{vanzari.date.total.toLocaleString('ro-RO')} vanzari</h2>
            <label>
              Ordoneaza{' '}
              <select value={sortare} onChange={(e) => { setSortare(e.target.value); setPagina(1); }}>
                <option value="date-asc">cele mai vechi</option>
                <option value="date-desc">cele mai noi</option>
                <option value="amount-desc">suma descrescator</option>
                <option value="amount-asc">suma crescator</option>
              </select>
            </label>
            <a href={`/api${baza}/export?${parametri}&sort=${sort}&order=${order}`} download>Exporta CSV</a>
          </div>

          {vanzari.date.total === 0 ? (
            <p className="mesaj">Nicio vanzare nu respecta filtrele.</p>
          ) : (
            <>
              <div className={vanzari.seIncarca ? 'tabel se-incarca' : 'tabel'}>
                <table>
                  <thead>
                    <tr><th>Data</th><th>Regiune</th><th>Categorie</th><th>Produs</th><th className="numar">Cantitate</th><th className="numar">Suma</th></tr>
                  </thead>
                  <tbody>
                    {vanzari.date.records.map((vanzare) => (
                      <tr key={vanzare.id}>
                        <td>{vanzare.date}</td>
                        <td>{vanzare.region}</td>
                        <td>{vanzare.category}</td>
                        <td>{vanzare.product}</td>
                        <td className="numar">{vanzare.quantity}</td>
                        <td className="numar">{formatSuma(vanzare.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="paginare">
                <button disabled={pagina === 1} onClick={() => setPagina(1)}>Prima</button>
                <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>Inapoi</button>
                <span>Pagina {pagina} din {vanzari.date.pages}</span>
                <button disabled={pagina >= vanzari.date.pages} onClick={() => setPagina(pagina + 1)}>Inainte</button>
                <button disabled={pagina >= vanzari.date.pages} onClick={() => setPagina(vanzari.date.pages)}>Ultima</button>
              </div>
            </>
          )}
        </section>
      )}
    </>
  );
}