/**
 * Fichier     : src/controllers/notes.controller.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : CRUD des notes d'une matière. Les routes sont de la
 *               forme /api/matieres/:matiereId/notes. On vérifie toujours
 *               d'abord que la matière appartient à l'élève connecté.
 */

const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const valider = require('../utils/validation');
const { verifierMatiere } = require('../utils/matiere');

const COLONNES = 'id, valeur, sujet, date, matiere_id';

/**
 * Lit et contrôle les champs d'une note. Échelle suisse : de 1 à 6.
 * @returns {{valeur: number, sujet: string, date: string}}
 */
function lireChamps(req) {
    const donnees = valider.corps(req);
    return {
        valeur: Math.round(valider.nombre(donnees.valeur, 'valeur', 1, 6) * 100) / 100,
        sujet: valider.texteObligatoire(donnees.sujet, 'sujet', 100),
        date: valider.date(donnees.date, 'date'),
    };
}

/**
 * Contrôle la matière, puis renvoie la note demandée ou une 404.
 * @returns {Promise<{matiereId: number, note: object}>}
 */
async function trouverNote(req) {
    const matiereId = valider.identifiant(req.params.matiereId);
    const noteId = valider.identifiant(req.params.noteId);
    await verifierMatiere(matiereId, req.etudiantId);

    const [lignes] = await pool.query(
        `SELECT ${COLONNES} FROM note WHERE id = ? AND matiere_id = ?`,
        [noteId, matiereId],
    );
    if (lignes.length === 0) {
        throw new ApiError(404, 'Note introuvable dans cette matière.');
    }
    return { matiereId, note: lignes[0] };
}

/**
 * GET /api/matieres/:matiereId/notes : notes de la matière, de la plus ancienne à la plus récente.
 */
async function lister(req, res) {
    const matiereId = valider.identifiant(req.params.matiereId);
    await verifierMatiere(matiereId, req.etudiantId);

    const [lignes] = await pool.query(
        `SELECT ${COLONNES} FROM note WHERE matiere_id = ? ORDER BY date, id`,
        [matiereId],
    );
    res.json(lignes);
}

/**
 * GET /api/matieres/:matiereId/notes/:noteId : une note.
 */
async function lire(req, res) {
    const { note } = await trouverNote(req);
    res.json(note);
}

/**
 * POST /api/matieres/:matiereId/notes : ajoute une note.
 */
async function creer(req, res) {
    const matiereId = valider.identifiant(req.params.matiereId);
    await verifierMatiere(matiereId, req.etudiantId);
    const { valeur, sujet, date } = lireChamps(req);

    const [resultat] = await pool.query(
        'INSERT INTO note (valeur, sujet, date, matiere_id) VALUES (?, ?, ?, ?)',
        [valeur, sujet, date, matiereId],
    );
    res.status(201).json({ id: resultat.insertId, valeur, sujet, date, matiere_id: matiereId });
}

/**
 * PUT /api/matieres/:matiereId/notes/:noteId : remplace une note.
 */
async function modifier(req, res) {
    const { matiereId, note } = await trouverNote(req);
    const { valeur, sujet, date } = lireChamps(req);

    await pool.query(
        'UPDATE note SET valeur = ?, sujet = ?, date = ? WHERE id = ?',
        [valeur, sujet, date, note.id],
    );
    res.json({ id: note.id, valeur, sujet, date, matiere_id: matiereId });
}

/**
 * DELETE /api/matieres/:matiereId/notes/:noteId : supprime une note.
 */
async function supprimer(req, res) {
    const { note } = await trouverNote(req);
    await pool.query('DELETE FROM note WHERE id = ?', [note.id]);
    res.json({ message: 'Note supprimée.' });
}

module.exports = { lister, lire, creer, modifier, supprimer };
