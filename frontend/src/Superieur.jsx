// BIO-TAGA Audias : GL-7 US07 - Consultation des demandes
// BIO-TAGA Audias : GL-8 US08 - Validation des congés
// BIO-TAGA Audias : GL-9 US09 - Rejet des congés
import { useState } from 'react';
import { api } from './api';
import { fr, LIBELLES, useDonnees } from './App.jsx';

export default function Superieur() {
  const [demandes, recharger, erreur] = useDonnees('/conges/equipe');
  const [message, setMessage] = useState('');

  async function decider(id, action) {
    try {
      await api(`/conges/${id}/${action}`, 'PATCH');
      setMessage(action === 'accepter' ? 'Demande acceptée.' : 'Demande rejetée.');
    } catch (e) { setMessage(e.message); }
    recharger();
  }

  return (
    <section>
      <h1>Demandes de l’équipe</h1>
      <button onClick={recharger}>Actualiser</button>
      <p role="status">{message || erreur}</p>
      {demandes?.length === 0 && <p>Aucune demande à examiner.</p>}
      <ul>
        {demandes?.map((d) => (
          <li key={d.id}>
            <span><strong>{d.employe}</strong> : du {fr(d.debut)} au {fr(d.fin)} ({d.jours} j)</span>
            {d.statut === 'EN_ATTENTE' ? (
              <span>
                <button onClick={() => decider(d.id, 'accepter')}>Accepter</button>{' '}
                <button className="danger" onClick={() => decider(d.id, 'rejeter')}>Rejeter</button>
              </span>
            ) : <b className={d.statut}>{LIBELLES[d.statut]}</b>}
          </li>
        ))}
      </ul>
    </section>
  );
}
