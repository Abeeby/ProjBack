-- =============================================================
-- Fichier     : seed.sql
-- Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
-- Auteur      : Amin Torrisi
-- Date        : 02.12.2026
-- Description : Données de démonstration, à lancer APRÈS create_db.sql.
--               Compte de démo : demo@agenda.ch / MotDePasse123
--               (le mot de passe est stocké haché avec bcrypt).
-- =============================================================

-- Le client lit ce fichier en UTF-8 (sinon les accents sont abîmés)
SET NAMES utf8mb4;

USE db_agenda_etudiant;

INSERT INTO etudiant (id, nom, prenom, email, mot_de_passe) VALUES
    (1, 'Démo', 'Élève', 'demo@agenda.ch', '$2b$10$oaY/Ou2Y6UrFoI.ZShXu4O3ELYck9QlohTeeZnGK/WPJWRhIXBQWS');

INSERT INTO matiere (id, code, nom, etudiant_id) VALUES
    (1, 'C295', 'Réaliser le backend d''une application', 1),
    (2, 'I165', 'Bases de données NoSQL', 1),
    (3, 'I347', 'Utiliser un service avec des conteneurs', 1);

INSERT INTO note (valeur, sujet, date, matiere_id) VALUES
    (5.5, 'Test théorique Express', '2026-09-10', 1),
    (5.0, 'Exercice API REST', '2026-10-01', 1),
    (4.5, 'Test MongoDB', '2026-10-15', 2),
    (5.5, 'QCM Docker', '2026-10-08', 3);

INSERT INTO absence (date, motif, periodes, matiere_id) VALUES
    ('2026-11-12', 'Maladie', 2, 1),
    ('2026-11-19', 'Rendez-vous médical', 1, 2);

-- jour : 1 = lundi ... 5 = vendredi
INSERT INTO creneau (jour, heure_debut, heure_fin, salle, prof, matiere_id) VALUES
    (1, '08:00', '09:35', 'C313', 'Andolfatto', 1),
    (2, '13:15', '14:50', 'C211', 'Benzonana', 2),
    (4, '09:50', '11:25', 'C313', 'Konoutse', 3);
