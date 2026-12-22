// HOUNVENOU Cabel : GL-3 US03 - Demande de congé
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Db } from './db';
import { MailService } from './mail.service';

const SOLDE = `
  SELECT u.quota_annuel AS quota,
    COALESCE(SUM(d.date_fin - d.date_debut + 1) FILTER (WHERE d.statut = 'ACCEPTEE'), 0)::int AS pris,
    COALESCE(SUM(d.date_fin - d.date_debut + 1) FILTER (WHERE d.statut = 'EN_ATTENTE'), 0)::int AS attente
  FROM utilisateur u
  LEFT JOIN demande_conge d ON d.employe_id = u.id
    AND EXTRACT(YEAR FROM d.date_debut) = $2
  WHERE u.id = $1 GROUP BY u.id`;

const COLONNES = `d.id, d.date_debut::text AS debut, d.date_fin::text AS fin,
  d.date_fin - d.date_debut + 1 AS jours, d.statut`;

const dateValide = (s?: string): s is string =>
  !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);

@Injectable()
export class CongesService {
  constructor(private db: Db, private mail: MailService) {}

  // DANVOGNANNOU Carlos : GL-2 (US02) : quota et solde
  async solde(id: number, annee = new Date().getFullYear()) {
    const [s] = await this.db.query(SOLDE, [id, annee]);
    return { ...s, disponible: s.quota - s.pris - s.attente };
  }

  // HOUNVENOU Cabel : GL-3 (US03) : soumettre une demande
  async soumettre(id: number, debut?: string, fin?: string) {
    if (!dateValide(debut) || !dateValide(fin)) throw new BadRequestException('Renseignez les deux dates.');
    if (fin < debut) throw new BadRequestException('La date de fin précède la date de début.');
    if (debut < new Date().toISOString().slice(0, 10)) throw new BadRequestException('La date de début est passée.');
    if (debut.slice(0, 4) !== fin.slice(0, 4)) throw new BadRequestException('Faites une demande par année.');
    const jours = (Date.parse(fin) - Date.parse(debut)) / 86400000 + 1;

    const demande = await this.db.transaction(async (c) => {
      // Verrou : deux envois simultanés ne peuvent pas dépasser le solde.
      await c.query('SELECT id FROM utilisateur WHERE id = $1 FOR UPDATE', [id]);
      const chevauche = await c.query(
        `SELECT 1 FROM demande_conge WHERE employe_id = $1 AND statut <> 'REJETEE'
         AND date_debut <= $3 AND date_fin >= $2`, [id, debut, fin]);
      if (chevauche.rowCount) throw new BadRequestException('Une demande couvre déjà ces dates.');
      const s = (await c.query(SOLDE, [id, Number(debut.slice(0, 4))])).rows[0];
      if (jours > s.quota - s.pris - s.attente) throw new BadRequestException('Solde insuffisant.');
      return (await c.query(
        `INSERT INTO demande_conge (employe_id, date_debut, date_fin)
         VALUES ($1, $2, $3) RETURNING id, statut`, [id, debut, fin])).rows[0];
    });

    const [p] = await this.db.query(
      `SELECT e.nom, s.email FROM utilisateur e JOIN utilisateur s ON s.id = e.superieur_id WHERE e.id = $1`, [id]);
    if (p) await this.mail.envoyer(p.email, 'Nouvelle demande de congé',
      `${p.nom} demande un congé du ${debut} au ${fin}.`);
    return demande;
  }

  // DANVOGNANNOU Carlos : GL-4 (US04) : suivi des demandes
  mesDemandes(id: number) {
    return this.db.query(
      `SELECT ${COLONNES} FROM demande_conge d WHERE d.employe_id = $1 ORDER BY d.date_demande DESC`, [id]);
  }

  // BIO-TAGA Audias : GL-7 (US07) : demandes de l'équipe
  demandesEquipe(superieurId: number) {
    return this.db.query(
      `SELECT ${COLONNES}, u.nom AS employe FROM demande_conge d
       JOIN utilisateur u ON u.id = d.employe_id WHERE u.superieur_id = $1
       ORDER BY (d.statut = 'EN_ATTENTE') DESC, d.date_demande DESC`, [superieurId]);
  }

  // BIO-TAGA Audias : GL-8 (US08) et GL-9 (US09) : accepter ou rejeter
  async decider(superieurId: number, demandeId: number, statut: 'ACCEPTEE' | 'REJETEE') {
    const [d] = await this.db.query(
      `UPDATE demande_conge d SET statut = $3, date_decision = now()
       FROM utilisateur u
       WHERE d.id = $1 AND u.id = d.employe_id AND u.superieur_id = $2 AND d.statut = 'EN_ATTENTE'
       RETURNING d.id, d.statut, u.email, d.date_debut::text AS debut, d.date_fin::text AS fin`,
      [demandeId, superieurId, statut]);
    if (!d) throw new NotFoundException('Demande introuvable ou déjà traitée.');
    const mot = statut === 'ACCEPTEE' ? 'acceptée' : 'rejetée';
    await this.mail.envoyer(d.email, `Demande de congé ${mot}`,
      `Votre congé du ${d.debut} au ${d.fin} a été ${mot === 'acceptée' ? 'accepté' : 'rejeté'}.`);
    return { id: d.id, statut: d.statut };
  }
}
