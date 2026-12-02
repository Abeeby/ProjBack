-- =============================================================
-- Fichier     : seed.sql
-- Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
-- Auteur      : Amin Torrisi
-- Date        : 02.12.2026
-- Description : Données de démonstration, à lancer APRÈS create_db.sql.
--               Peut être relancé autant de fois qu'on veut.
--               Compte de démo : demo@agenda.ch / MotDePasse123
--               (le mot de passe est stocké haché avec bcrypt).
-- =============================================================

-- Le client lit ce fichier en UTF-8 (sinon les accents sont abîmés)
SET NAMES utf8mb4;

USE db_agenda_etudiant;

-- Relançable : on efface d'abord l'ancien compte de démo
-- (ses matières, notes, absences et créneaux partent avec lui : cascade).
DELETE FROM etudiant WHERE email = 'demo@agenda.ch';

INSERT INTO etudiant (nom, prenom, email, mot_de_passe) VALUES
    ('Démo', 'Élève', 'demo@agenda.ch', '$2b$10$oaY/Ou2Y6UrFoI.ZShXu4O3ELYck9QlohTeeZnGK/WPJWRhIXBQWS');
SET @etudiant = LAST_INSERT_ID();

-- On garde l'id de chaque matière créée dans une variable
INSERT INTO matiere (code, nom, etudiant_id) VALUES ('C295', 'Réaliser le backend d''une application', @etudiant);
SET @c295 = LAST_INSERT_ID();
INSERT INTO matiere (code, nom, etudiant_id) VALUES ('I165', 'Bases de données NoSQL', @etudiant);
SET @i165 = LAST_INSERT_ID();
INSERT INTO matiere (code, nom, etudiant_id) VALUES ('I347', 'Utiliser un service avec des conteneurs', @etudiant);
SET @i347 = LAST_INSERT_ID();

INSERT INTO note (valeur, sujet, date, matiere_id) VALUES
    (5.5, 'Test théorique Express', '2026-09-10', @c295),
    (5.0, 'Exercice API REST', '2026-10-01', @c295),
    (4.5, 'Test MongoDB', '2026-10-15', @i165),
    (5.5, 'QCM Docker', '2026-10-08', @i347);

INSERT INTO absence (date, motif, periodes, matiere_id) VALUES
    ('2026-11-12', 'Maladie', 2, @c295),
    ('2026-11-19', 'Rendez-vous médical', 1, @i165);

-- jour : 1 = lundi ... 5 = vendredi
INSERT INTO creneau (jour, heure_debut, heure_fin, salle, prof, matiere_id) VALUES
    (1, '08:00', '09:35', 'C313', 'Andolfatto', @c295),
    (2, '13:15', '14:50', 'C211', 'Benzonana', @i165),
    (4, '09:50', '11:25', 'C313', 'Konoutse', @i347);
