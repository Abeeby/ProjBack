# Journal de travail

Agenda de l'étudiant (ProjBackend, SI-CA2a), Amin Torrisi

Journal rédigé le 23.12.2026 avec l'aide d'une IA (Claude), à partir de l'historique GitHub, des dépôts sur Teams et des essais du jour. Les heures sont celles des enregistrements, pas le temps passé.

## 04.11.2026 : sujet, cahier des charges et MCD

- 14 h 02 : dépôt GitHub créé.
- 15 h 09 : cahier des charges remis sur Teams.
- 15 h 45 : cahier des charges et MCD ajoutés au dépôt ([7e5f0b3](https://github.com/Abeeby/ProjBack/commit/7e5f0b3)).
- Mes choix : le sujet et les entités Étudiant, Matière, Note, Absence et Créneau.
- Part de l'IA : mise en forme du cahier des charges et dessin du MCD.

## 02.12.2026 : base de données et API

- 13 h 51 : MLD et script de création de la base ([62e54ab](https://github.com/Abeeby/ProjBack/commit/62e54ab)).
- 13 h 51 : API avec comptes, token, matières, notes, absences et créneaux ([b5f245e](https://github.com/Abeeby/ProjBack/commit/b5f245e)).
- 13 h 51 : collection Postman de 65 requêtes et 122 tests ([17d30c6](https://github.com/Abeeby/ProjBack/commit/17d30c6)).
- 13 h 51 : README et documentation de l'API ([dafdfba](https://github.com/Abeeby/ProjBack/commit/dafdfba)).
- 13 h 52 : 18 tickets GitHub, dont 5 user stories.
- 13 h 54 : données de démonstration que l'on peut relancer ([ce6a28a](https://github.com/Abeeby/ProjBack/commit/ce6a28a)).
- Part de l'IA : une grande partie du code, des tests et des documents, ainsi que les tickets.

## 23.12.2026 : essais sur mon PC et rendu

- 12 h 23 : API installée et testée sous Windows, 122 tests réussis.
- 13 h 34 : tableau GitHub Project avec 4 sprints, puis accès donné à l'enseignante.
- 14 h 00 : correction de la page `/api-docs`, vide sous Windows ([38c31cf](https://github.com/Abeeby/ProjBack/commit/38c31cf)).
- 14 h 04 : correction remise au bon endroit dans la ligne ([55a5c51](https://github.com/Abeeby/ProjBack/commit/55a5c51)).
- Ensuite : ce journal, deux phrases du README précisées et préparation de la version 1.0.
- Part de l'IA : installation, lancement des tests, tableau GitHub, recherche de l'erreur, correction remise en place, README et ce journal.

## Problèmes rencontrés et solutions

- **Page de documentation vide sous Windows.** `path.join` écrit les chemins avec `\`, et l'outil qui cherche les routes ne lit que `/`. Solution : `.replaceAll('\\', '/')` dans `src/config/swagger.js`, ligne 149.
- **Première correction au mauvais endroit.** Le morceau était collé en début de ligne, et le fichier ne pouvait plus être lu. Sa place est entre `)` et `]`. Après réparation, la documentation générée contient les 24 routes.
- **Support de cours remplacé par Créneau.** Le cahier des charges remis sur Teams prévoyait Support de cours en bonus. Créneau sert à afficher l'horaire de la semaine.

## Reste à faire

- Modifier et supprimer son compte étudiant.
