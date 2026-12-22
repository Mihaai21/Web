import { useEffect, useState } from 'react';
import { api } from './api.js';
import { Login } from './Login.jsx';

export default function App() {
  const [user, setUser] = useState(undefined);
  const [ecran, setEcran] = useState('explorare');

  useEffect(() => {
    api('/auth/me').then(setUser).catch(() => setUser(null));
  }, []);

  async function iesire() {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    setEcran('explorare');
  }

  if (user === undefined) return <p className="mesaj">Se incarca...</p>;
  if (user === null) return <Login laLogin={setUser} />;

  return (
    <>
      <header>
        <strong>Analiza vanzarilor</strong>
        <nav>
          <button className={ecran === 'explorare' ? 'activ' : ''} onClick={() => setEcran('explorare')}>Explorare</button>
          <button className={ecran === 'analize' ? 'activ' : ''} onClick={() => setEcran('analize')}>Analize</button>
        </nav>
        <span>{user.email} ({user.role})</span>
        <button onClick={iesire}>Iesire</button>
      </header>
      <main>
        
        {ecran === 'explorare' && <h1>Explorare</h1>}
        {ecran === 'analize' && <h1>Analize</h1>}
      </main>
    </>
  );
}