# Agenda de l'étudiant : API

API REST qui permet à un élève de suivre lui-même ses **matières**, ses **notes**, ses **absences** et son **horaire**.
Projet ProjBackend, classe SI-CA2a, CPNV. Mandante : Violeta Seretan. Mandataire : Amin Torrisi.

- Node.js + Express, base MySQL
- Sécurisée par un token (JWT) : chaque élève ne voit et ne modifie que ses propres données
- Pas d'interface graphique : on la teste avec **Postman**
- Documentation générée depuis les commentaires du code (Swagger)

---

## Démarrer en 5 étapes

Prérequis : **Node.js 20 ou plus** et **MySQL 8** (ou MariaDB) installés.

| # | Commande ou action | Ce que ça fait |
|---|---|---|
| 1 | Exécuter `database/create_db.sql` dans MySQL (Workbench, phpMyAdmin ou `mysql -u root -p < database/create_db.sql`) | Crée la base `db_agenda_etudiant` et ses 5 tables |
| 2 | *(facultatif)* Exécuter `database/seed.sql` | Ajoute un compte de démo : `demo@agenda.ch` / `MotDePasse123` |
| 3 | Copier `.env.example` en `.env`, puis remplir `DB_PASSWORD` et `JWT_SECRET` | Donne à l'API le mot de passe MySQL et le secret des tokens |
| 4 | `npm install` | Télécharge les bibliothèques (dossier `node_modules`) |
| 5 | `npm start` | Lance l'API sur http://localhost:3000 |

La documentation interactive est alors sur **http://localhost:3000/api-docs**.

---

## Tester avec Postman

1. Dans Postman : **Import**, puis choisir les deux fichiers du dossier `postman/`.
2. En haut à droite, choisir l'environnement **« Agenda étudiant : local »**.
3. Clic droit sur la collection, puis **Run collection**, puis **Run**.

La collection contient **65 requêtes et 122 tests automatiques**, à lancer dans l'ordre. Elle crée un compte, se connecte, puis teste chaque route, les cas d'erreur, la sécurité entre deux élèves et les suppressions. Elle peut être relancée autant de fois qu'on veut.

En ligne de commande (API démarrée) : `npm test`.

---

## Les routes

Toutes les routes sauf inscription et connexion demandent l'en-tête `Authorization: Bearer <token>`.

| Méthode | Route | Rôle |
|---|---|---|
| POST | `/api/auth/inscription` | Créer un compte |
| POST | `/api/auth/connexion` | Se connecter, recevoir le token |
| GET | `/api/auth/moi` | Voir son profil |
| GET, POST | `/api/matieres` | Lister ses matières, en créer une |
| GET, PUT, DELETE | `/api/matieres/:matiereId` | Voir (avec moyenne et absences), modifier, supprimer |
| GET, POST | `/api/matieres/:matiereId/notes` | Lister les notes, en ajouter une |
| GET, PUT, DELETE | `/api/matieres/:matiereId/notes/:noteId` | Voir, modifier, supprimer une note |
| GET, POST | `/api/matieres/:matiereId/absences` | Lister les absences, en ajouter une |
| GET, PUT, DELETE | `/api/matieres/:matiereId/absences/:absenceId` | Voir, modifier, supprimer une absence |
| GET, POST | `/api/matieres/:matiereId/creneaux` | Lister les créneaux, en ajouter un |
| GET, PUT, DELETE | `/api/matieres/:matiereId/creneaux/:creneauId` | Voir, modifier, supprimer un créneau |
| GET | `/api/horaire` | Tout l'horaire de la semaine, trié par jour et heure |

### Règles des données

- **Note** : de 1 à 6, avec un sujet et une date (`AAAA-MM-JJ`).
- **Absence** : une date, un motif facultatif, de 1 à 12 périodes (1 par défaut).
- **Créneau** : jour de 1 (lundi) à 5 (vendredi), heures `HH:MM`, fin après début.
- **Matière** : code unique par élève (mis en majuscules). La supprimer supprime aussi ses notes, absences et créneaux.
- Chaque matière renvoie sa `moyenne`, sa `moyenne_arrondie` (au demi-point), `nb_notes` et `periodes_absence`.

### Codes de réponse

| Code | Quand |
|---|---|
| 200 / 201 | Réussi / créé |
| 400 | Donnée manquante ou invalide (le message dit quel champ) |
| 401 | Token absent, faux ou expiré, ou mauvais mot de passe |
| 404 | Route ou ressource introuvable (aussi quand elle appartient à un autre élève) |
| 409 | Doublon (e-mail déjà inscrit, code de matière déjà utilisé) |
| 503 | MySQL injoignable (l'API ne plante pas et repart quand MySQL revient) |

Toutes les erreurs ont la même forme : `{ "message": "..." }`.

---

## Organisation du code

```
src/
  server.js              Point d'entrée : lit le .env, teste MySQL, lance le serveur
  app.js                 Assemble Express : JSON, doc, routes, erreurs
  config/db.js           Connexion MySQL (pool)
  config/swagger.js      Génère la doc depuis les commentaires des routes
  middlewares/auth.js    Vérifie le token et trouve l'élève connecté
  middlewares/errors.js  Transforme toute erreur en réponse JSON propre
  routes/                Les URL et leur documentation (@openapi)
  controllers/           La logique : contrôle des données + requêtes SQL
  utils/                 Validation, contrôle de propriété, classe ApiError
database/                Script de création de la base et données de démo
postman/                 Collection de tests et environnement
docs/                    Cahier des charges, MCD, MLD, journal de travail, openapi.json
scripts/export-docs.js   « npm run docs » : écrit docs/openapi.json
```

Un élève est trouvé grâce à son token, et **chaque route ne donne accès qu'à ses données** : soit la requête SQL filtre sur son id (`etudiant_id`), soit l'API vérifie d'abord que la donnée lui appartient. C'est ce qui l'empêche de voir les données d'un autre élève.

---

## Sécurité

- Mots de passe hachés avec **bcrypt**, jamais renvoyés par l'API.
- Tokens signés avec `JWT_SECRET` (dans le `.env`, jamais sur GitHub), valables 8 h.
- Requêtes SQL avec des **paramètres** (`?`) : mysql2 échappe les valeurs, ce qui protège des injections SQL.
- Message identique pour un e-mail inconnu et un mauvais mot de passe.

---

## Conventions

- JavaScript : `camelCase` pour les variables et fonctions, `PascalCase` pour les classes, 4 espaces.
- Base de données : noms en minuscules et `snake_case`, tables au singulier, clé primaire `id`, clé étrangère `<table>_id`.
- Les champs JSON reprennent les noms des colonnes (`heure_debut`, `matiere_id`...).
- Chaque fichier commence par un en-tête (fichier, projet, auteur, date, description).

---

## Écart avec le cahier des charges

Le cahier des charges prévoyait en bonus l'entité **Support de cours**. Le MCD (semaine 2) l'a remplacée par **Créneau**, pour gérer l'horaire de la semaine (`/api/horaire`). Support de cours n'est pas réalisé.

---

## Méthode

Méthode agile, 4 sprints de 2 semaines, suivis dans les **milestones** et les **issues** du dépôt (GitHub Project).

| Sprint | Dates | Contenu |
|---|---|---|
| 1 | 04.11 au 17.11.2026 | Cahier des charges, MCD, dépôt GitHub |
| 2 | 18.11 au 01.12.2026 | MLD, script de la base |
| 3 | 02.12 au 15.12.2026 | Compte et token, matières, notes, absences |
| 4 | 16.12.2026 au 13.01.2027 | Créneaux et horaire, erreurs, documentation, tests, version 1.0 |

---

## Utilisation de l'IA

Une IA (Claude) a aidé à la mise en forme des documents, au passage du MCD au MLD, à l'écriture du code, des commentaires et de la collection de tests Postman. Amin a choisi le sujet et les entités du MCD, et reste responsable du code rendu.
