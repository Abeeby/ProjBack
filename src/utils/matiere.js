/**
 * Fichier     : src/utils/matiere.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Contrôle de propriété. Avant de toucher à une note,
 *               une absence ou un créneau, on vérifie que la matière
 *               appartient bien à l'élève connecté. Si ce n'est pas
 *               le cas, on répond 404 (et pas 403) pour ne pas révéler
 *               qu'une matière avec cet id existe chez quelqu'un d'autre.
 */

const pool = require('../config/db');
const ApiError = require('./ApiError');

/**
 * Renvoie la matière si elle appartient à l'élève, sinon lance une 404.
 * @param {number} matiereId
 * @param {number} etudiantId
 * @returns {Promise<object>}
 */
async function verifierMatiere(matiereId, etudiantId) {
    const [lignes] = await pool.query(
        'SELECT id, code, nom FROM matiere WHERE id = ? AND etudiant_id = ?',
        [matiereId, etudiantId],
    );
    if (lignes.length === 0) {
        throw new ApiError(404, 'Matière introuvable.');
    }
    return lignes[0];
}

module.exports = { verifierMatiere };
