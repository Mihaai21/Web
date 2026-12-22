import { useState } from 'react';
import { api } from './api.js';

export function Login({ laLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [eroare, setEroare] = useState('');
  const [seTrimite, setSeTrimite] = useState(false);

  async function trimite(event) {
    event.preventDefault(); 
    setEroare('');
    setSeTrimite(true);
    try {
      const user = await api('/auth/login', { method: 'POST', body: { email, password } });
      laLogin(user);
    } catch (err) {
      setEroare(err.message);
      setSeTrimite(false);
    }
  }

  return (
    <form className="card login" onSubmit={trimite}>
      <h1>Autentificare</h1>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
      </label>
      <label>
        Parola
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
      </label>
      {eroare && <p className="eroare" role="alert">{eroare}</p>}
      <button disabled={seTrimite}>{seTrimite ? 'Se verifica...' : 'Intra in cont'}</button>
    </form>
  );
}