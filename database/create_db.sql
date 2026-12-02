-- =============================================================
-- Fichier     : create_db.sql
-- Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
-- Auteur      : Amin Torrisi
-- Date        : 02.12.2026
-- Description : Crée la base MySQL de l'API à partir du MLD.
--               Chaque table de données appartient à un étudiant,
--               directement (matiere) ou via sa matière (note,
--               absence, creneau). Supprimer une matière supprime
--               ses notes, absences et créneaux (ON DELETE CASCADE).
-- =============================================================

-- Le client lit ce fichier en UTF-8 (sinon les accents sont abîmés)
SET NAMES utf8mb4;

DROP DATABASE IF EXISTS db_agenda_etudiant;
CREATE DATABASE db_agenda_etudiant
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;
USE db_agenda_etudiant;

-- Compte de l'élève. Le mot de passe est stocké haché (bcrypt), jamais en clair.
CREATE TABLE etudiant (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nom           VARCHAR(50)  NOT NULL,
    prenom        VARCHAR(50)  NOT NULL,
    email         VARCHAR(100) NOT NULL,
    mot_de_passe  VARCHAR(255) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_etudiant_email (email)
) ENGINE = InnoDB;

-- Branche suivie par un élève. Un même code peut exister chez deux élèves,
-- mais pas deux fois chez le même élève.
CREATE TABLE matiere (
    id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
    code         VARCHAR(20)  NOT NULL,
    nom          VARCHAR(100) NOT NULL,
    etudiant_id  INT UNSIGNED NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_matiere_etudiant_code (etudiant_id, code),
    CONSTRAINT fk_matiere_etudiant
        FOREIGN KEY (etudiant_id) REFERENCES etudiant (id)
        ON DELETE CASCADE
) ENGINE = InnoDB;

-- Résultat dans une matière. Échelle suisse : de 1.0 à 6.0.
CREATE TABLE note (
    id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
    valeur       DECIMAL(3,2) NOT NULL,
    sujet        VARCHAR(100) NOT NULL,
    date         DATE         NOT NULL,
    matiere_id   INT UNSIGNED NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT ck_note_valeur CHECK (valeur BETWEEN 1 AND 6),
    CONSTRAINT fk_note_matiere
        FOREIGN KEY (matiere_id) REFERENCES matiere (id)
        ON DELETE CASCADE
) ENGINE = InnoDB;

-- Absence dans une matière, comptée en périodes.
CREATE TABLE absence (
    id           INT UNSIGNED     NOT NULL AUTO_INCREMENT,
    date         DATE             NOT NULL,
    motif        VARCHAR(255)     NULL,
    periodes     TINYINT UNSIGNED NOT NULL DEFAULT 1,
    matiere_id   INT UNSIGNED     NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT ck_absence_periodes CHECK (periodes BETWEEN 1 AND 12),
    CONSTRAINT fk_absence_matiere
        FOREIGN KEY (matiere_id) REFERENCES matiere (id)
        ON DELETE CASCADE
) ENGINE = InnoDB;

-- Créneau de l'horaire hebdomadaire. jour : 1 = lundi ... 5 = vendredi.
CREATE TABLE creneau (
    id           INT UNSIGNED     NOT NULL AUTO_INCREMENT,
    jour         TINYINT UNSIGNED NOT NULL,
    heure_debut  TIME             NOT NULL,
    heure_fin    TIME             NOT NULL,
    salle        VARCHAR(20)      NULL,
    prof         VARCHAR(100)     NULL,
    matiere_id   INT UNSIGNED     NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT ck_creneau_jour CHECK (jour BETWEEN 1 AND 5),
    CONSTRAINT ck_creneau_heures CHECK (heure_fin > heure_debut),
    CONSTRAINT fk_creneau_matiere
        FOREIGN KEY (matiere_id) REFERENCES matiere (id)
        ON DELETE CASCADE
) ENGINE = InnoDB;
