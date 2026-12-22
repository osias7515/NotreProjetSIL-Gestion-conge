# Congés GASA (Jira GL)

## Lancement (Node 20.12+ et Docker)
    docker compose up -d
    cd backend && npm install && npm start
    cd frontend && npm install && npm run dev      # autre terminal

Application : http://localhost:5173 ; mails reçus : http://localhost:8025
Comptes : employe@gasa.test et chef@gasa.test (mot de passe azerty123)

## Répartition par membre
| Membre | Tickets | Fichiers principaux |
|---|---|---|
| KINSOU Osias | GL-1 US01 Authentification | socle, database/, auth.ts, App.jsx |
| VONANON Martin | GL-5 US05 Notification employé, GL-6 US06 Notification supérieur | mail.service.ts |
| HOUNVENOU Cabel | GL-3 US03 Demande de congé | conges.service.ts, conges.controller.ts |
| DANVOGNANNOU Carlos | GL-2 US02 Gestion du quota, GL-4 US04 Suivi des demandes | Employe.jsx |
| BIO-TAGA Audias | GL-7 US07 Consultation, GL-8 US08 Validation, GL-9 US09 Rejet | Superieur.jsx |

Les requêtes SQL de GL-2, 4, 7, 8, 9 sont dans conges.service.ts (envoyé par Cabel).
Copier backend/.env.example vers backend/.env après le clonage.

## Envoi sur GitHub
Chacun, depuis son propre compte, dans cet ordre : Osias, Martin, Cabel, Carlos, Audias.
L'application complète ne démarre qu'après la dernière fusion.

    git switch main && git pull
    git switch -c feature/GL-X-nom
    # copier ses fichiers depuis l'archive
    git add <ses fichiers>
    git commit -m "GL-X USxx - Nom du ticket (Nom du membre)"
    git push -u origin feature/GL-X-nom
    # ouvrir une Pull Request intitulée "GL-X ...", puis la fusionner

Osias envoie : .gitignore, README.md, docker-compose.yml, database/, les package.json,
backend/tsconfig.json, backend/.env.example, backend/src/{main,env,app.module,db,auth}.ts,
frontend/index.html, frontend/vite.config.js, frontend/src/{main.jsx,App.jsx,api.js,style.css}

## Relier GitHub à Jira (à faire)
1. Un administrateur du site Jira : Apps > Explore more apps > « GitHub for Atlassian » > Get app.
2. Ouvrir l'application (Get started) et connecter le compte ou l'organisation GitHub
   (il faut en être propriétaire), puis choisir le dépôt.
3. Mettre la clé du ticket (GL-1...) dans les branches, commits et titres de Pull Request.
4. Vérifier dans un ticket, partie « Développement ».

## Règles ajoutées (absentes des tickets, à valider)
PostgreSQL ; quota de 30 jours calendaires par an ; refus des dates passées,
des chevauchements, du solde insuffisant et des demandes à cheval sur deux années.
