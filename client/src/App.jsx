import { useEffect, useState } from 'react';
import { Analize } from './Analize.jsx';
import { api } from './api.js';
import { Explorare } from './Explorare.jsx';
import { Login } from './Login.jsx';

export default function App() {
  const [user, setUser] = useState(undefined);
  const [ecran, setEcran] = useState('explorare');
  const [analiza, setAnaliza] = useState(null); 
  useEffect(() => {
    api('/auth/me').then(setUser).catch(() => setUser(null));
  }, []);

  function deschide(ecranNou, analizaNoua = null) {
    setEcran(ecranNou);
    setAnaliza(analizaNoua);
  }

  async function iesire() {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    deschide('explorare');
  }

  if (user === undefined) return <p className="mesaj">Se incarca...</p>;
  if (user === null) return <Login laLogin={setUser} />;

  return (
    <>
      <header>
        <strong>Analiza vanzarilor</strong>
        <nav>
          <button className={ecran === 'explorare' ? 'activ' : ''} onClick={() => deschide('explorare')}>Explorare</button>
          <button className={ecran === 'analize' ? 'activ' : ''} onClick={() => deschide('analize')}>Analize</button>
        </nav>
        <span>{user.email} ({user.role})</span>
        <button onClick={iesire}>Iesire</button>
      </header>
      <main>

        {ecran === 'explorare' && <Explorare key={analiza?.id ?? 'nou'} user={user} analiza={analiza} />}
        {ecran === 'analize' && <Analize user={user} laDeschidere={(aleasa) => deschide('explorare', aleasa)} />}
      </main>
    </>
  );
}