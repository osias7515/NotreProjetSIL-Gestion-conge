// KINSOU Osias : GL-1 US01 - Authentification
import { useEffect, useState } from 'react';
import { api } from './api';
import Employe from './Employe.jsx';
import Superieur from './Superieur.jsx';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('user')));
  if (!user) return <Connexion onLogin={setUser} />;
  return (
    <>
      <header>
        <strong>Congés GASA</strong>
        <span>{user.nom}</span>
        <button onClick={() => { sessionStorage.clear(); setUser(null); }}>Se déconnecter</button>
      </header>
      <main>{user.role === 'EMPLOYE' ? <Employe /> : <Superieur />}</main>
    </>
  );
}

function Connexion({ onLogin }) {
  const [erreur, setErreur] = useState('');
  async function envoyer(e) {
    e.preventDefault();
    try {
      const { token, user } = await api('/auth/login', 'POST', Object.fromEntries(new FormData(e.target)));
      sessionStorage.setItem('token', token);
      sessionStorage.setItem('user', JSON.stringify(user));
      onLogin(user);
    } catch (err) { setErreur(err.message); }
  }
  return (
    <main className="connexion">
      <h1>Congés GASA</h1>
      <form onSubmit={envoyer}>
        <label>E-mail<input name="email" type="email" required /></label>
        <label>Mot de passe<input name="motDePasse" type="password" required /></label>
        <button>Se connecter</button>
        <p role="alert">{erreur}</p>
      </form>
    </main>
  );
}

export const fr = (d) => d.split('-').reverse().join('/');
export const LIBELLES = { EN_ATTENTE: 'En attente', ACCEPTEE: 'Acceptée', REJETEE: 'Rejetée' };

export function useDonnees(path) {
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState('');
  const charger = () => api(path).then(setDonnees).catch((e) => setErreur(e.message));
  useEffect(() => { charger(); }, [path]);
  return [donnees, charger, erreur];
}
