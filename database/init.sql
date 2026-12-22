CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE utilisateur (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  mot_de_passe TEXT NOT NULL,
  role VARCHAR(10) NOT NULL CHECK (role IN ('EMPLOYE','SUPERIEUR')),
  superieur_id INT REFERENCES utilisateur(id),
  quota_annuel INT NOT NULL DEFAULT 30 CHECK (quota_annuel >= 0)
);

CREATE TABLE demande_conge (
  id SERIAL PRIMARY KEY,
  employe_id INT NOT NULL REFERENCES utilisateur(id),
  date_debut DATE NOT NULL,
  date_fin DATE NOT NULL,
  statut VARCHAR(12) NOT NULL DEFAULT 'EN_ATTENTE'
    CHECK (statut IN ('EN_ATTENTE','ACCEPTEE','REJETEE')),
  date_demande TIMESTAMPTZ NOT NULL DEFAULT now(),
  date_decision TIMESTAMPTZ,
  CHECK (date_fin >= date_debut)
);

-- Comptes de test (mot de passe : azerty123)
INSERT INTO utilisateur (nom,email,mot_de_passe,role,superieur_id) VALUES
 ('Chef Test','chef@gasa.test',crypt('azerty123',gen_salt('bf')),'SUPERIEUR',NULL),
 ('Employé Test','employe@gasa.test',crypt('azerty123',gen_salt('bf')),'EMPLOYE',1);
