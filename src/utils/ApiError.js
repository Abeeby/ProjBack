/**
 * Fichier     : src/utils/ApiError.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Erreur « prévue » de l'API. Elle porte le code HTTP
 *               à renvoyer (400, 401, 404, 409...) et un message clair
 *               pour l'utilisateur. Le gestionnaire d'erreurs
 *               (middlewares/errors.js) la transforme en réponse JSON.
 */

class ApiError extends Error {
    /**
     * @param {number} status  Code HTTP à renvoyer
     * @param {string} message Message lisible par l'utilisateur
     */
    constructor(status, message) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

module.exports = ApiError;
