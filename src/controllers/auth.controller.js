/**
 * Fichier     : src/controllers/auth.controller.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Comptes élèves. Inscription (le mot de passe est haché
 *               avec bcrypt avant d'être enregistré), connexion (renvoie
 *               un token signé) et lecture du profil de l'élève connecté.
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const valider = require('../utils/validation');

// Nombre de « tours » de bcrypt : plus c'est haut, plus c'est lent à casser.
const TOURS_BCRYPT = 10;

/**
 * Contrôle le mot de passe sans le modifier (on ne retire pas les espaces).
 * bcrypt ne lit que les 72 premiers octets, d'où la limite haute.
 * @returns {string}
 */
function validerMotDePasse(valeur) {
    if (typeof valeur !== 'string' || valeur.length < 8 || valeur.length > 72) {
        throw new ApiError(400, 'Le champ « mot_de_passe » doit contenir entre 8 et 72 caractères.');
    }
    return valeur;
}

/**
 * Crée un token qui contient l'id de l'élève, signé avec JWT_SECRET.
 * @param {number} etudiantId
 * @returns {string}
 */
function creerToken(etudiantId) {
    return jwt.sign({ id: etudiantId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    });
}

/**
 * POST /api/auth/inscription : crée un compte élève.
 */
async function inscription(req, res) {
    const donnees = valider.corps(req);
    const nom = valider.texteObligatoire(donnees.nom, 'nom', 50);
    const prenom = valider.texteObligatoire(donnees.prenom, 'prenom', 50);
    const email = valider.email(donnees.email);
    const motDePasse = validerMotDePasse(donnees.mot_de_passe);

    const [existant] = await pool.query('SELECT id FROM etudiant WHERE email = ?', [email]);
    if (existant.length > 0) {
        throw new ApiError(409, 'Un compte existe déjà avec cet e-mail.');
    }

    const hash = await bcrypt.hash(motDePasse, TOURS_BCRYPT);
    const [resultat] = await pool.query(
        'INSERT INTO etudiant (nom, prenom, email, mot_de_passe) VALUES (?, ?, ?, ?)',
        [nom, prenom, email, hash],
    );

    // On ne renvoie jamais le mot de passe, même haché.
    res.status(201).json({ id: resultat.insertId, nom, prenom, email });
}

/**
 * POST /api/auth/connexion : vérifie e-mail et mot de passe, renvoie un token.
 */
async function connexion(req, res) {
    const donnees = valider.corps(req);
    const email = valider.email(donnees.email);
    if (typeof donnees.mot_de_passe !== 'string' || donnees.mot_de_passe === '') {
        throw new ApiError(400, 'Le champ « mot_de_passe » est obligatoire.');
    }

    const [lignes] = await pool.query(
        'SELECT id, nom, prenom, email, mot_de_passe FROM etudiant WHERE email = ?',
        [email],
    );
    const etudiant = lignes[0];
    const motDePasseCorrect = etudiant
        ? await bcrypt.compare(donnees.mot_de_passe, etudiant.mot_de_passe)
        : false;

    // Même message dans les deux cas : on ne dit pas si l'e-mail existe.
    if (!motDePasseCorrect) {
        throw new ApiError(401, 'E-mail ou mot de passe incorrect.');
    }

    res.json({
        token: creerToken(etudiant.id),
        etudiant: { id: etudiant.id, nom: etudiant.nom, prenom: etudiant.prenom, email: etudiant.email },
    });
}

/**
 * GET /api/auth/moi : profil de l'élève connecté.
 */
async function moi(req, res) {
    const [lignes] = await pool.query(
        'SELECT id, nom, prenom, email FROM etudiant WHERE id = ?',
        [req.etudiantId],
    );
    res.json(lignes[0]);
}

module.exports = { inscription, connexion, moi };
