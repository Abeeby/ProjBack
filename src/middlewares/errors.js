/**
 * Fichier     : src/middlewares/errors.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Les deux derniers middlewares de l'application.
 *               - routeIntrouvable : répond 404 si aucune route ne correspond.
 *               - gestionnaireErreurs : attrape toutes les erreurs et
 *                 renvoie toujours un JSON { message } avec le bon code
 *                 HTTP. L'API ne plante jamais et ne montre jamais de
 *                 détail technique à l'utilisateur.
 */

const ApiError = require('../utils/ApiError');

/**
 * Aucune route n'a répondu : on renvoie une 404.
 */
function routeIntrouvable(req, res) {
    res.status(404).json({ message: `Route introuvable : ${req.method} ${req.originalUrl}` });
}

/**
 * Gestionnaire d'erreurs Express (il a 4 paramètres, c'est ce qui le
 * distingue d'un middleware normal).
 */
// eslint-disable-next-line no-unused-vars
function gestionnaireErreurs(erreur, req, res, next) {
    // Erreur prévue par notre code (validation, token, ressource absente...)
    if (erreur instanceof ApiError) {
        return res.status(erreur.status).json({ message: erreur.message });
    }

    // JSON mal écrit dans le corps de la requête
    if (erreur.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Le corps de la requête n\'est pas un JSON valide.' });
    }

    // Doublon refusé par MySQL (contrainte UNIQUE)
    if (erreur.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Cette valeur existe déjà.' });
    }

    // Contrainte CHECK refusée par MySQL (filet de sécurité)
    if (erreur.code === 'ER_CHECK_CONSTRAINT_VIOLATED' || erreur.errno === 4025) {
        return res.status(400).json({ message: 'Une valeur ne respecte pas les règles de la base.' });
    }

    // MySQL est arrêté ou injoignable
    if (['ECONNREFUSED', 'PROTOCOL_CONNECTION_LOST', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR'].includes(erreur.code)) {
        console.error('[BD]', erreur.code, erreur.message);
        return res.status(503).json({ message: 'Base de données indisponible. Réessayez plus tard.' });
    }

    // Erreur imprévue : on la note dans la console, sans la montrer au client
    console.error('[Erreur interne]', erreur);
    return res.status(500).json({ message: 'Erreur interne du serveur.' });
}

module.exports = { routeIntrouvable, gestionnaireErreurs };
