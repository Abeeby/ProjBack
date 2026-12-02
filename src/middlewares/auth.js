/**
 * Fichier     : src/middlewares/auth.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Protège les routes avec le token. Le client envoie
 *               l'en-tête « Authorization: Bearer <token> ». On vérifie
 *               la signature du token, puis on met l'id de l'élève dans
 *               req.etudiantId. Toutes les requêtes SQL suivantes
 *               utilisent cet id : un élève ne voit que ses données.
 */

const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const ApiError = require('../utils/ApiError');

/**
 * Middleware Express : laisse passer la requête seulement si le token est valide.
 */
async function verifierToken(req, res, next) {
    const entete = req.headers.authorization || '';
    const [type, token] = entete.split(' ');

    if (type !== 'Bearer' || !token) {
        throw new ApiError(401, 'Token manquant. Ajoutez l\'en-tête « Authorization: Bearer <token> ».');
    }

    let contenu;
    try {
        contenu = jwt.verify(token, process.env.JWT_SECRET);
    } catch (erreur) {
        const message = erreur.name === 'TokenExpiredError'
            ? 'Token expiré. Reconnectez-vous.'
            : 'Token invalide.';
        throw new ApiError(401, message);
    }

    // On vérifie que le compte existe encore (il a pu être supprimé depuis).
    const [lignes] = await pool.query('SELECT id FROM etudiant WHERE id = ?', [contenu.id]);
    if (lignes.length === 0) {
        throw new ApiError(401, 'Le compte lié à ce token n\'existe plus.');
    }

    req.etudiantId = contenu.id;
    next();
}

module.exports = verifierToken;
