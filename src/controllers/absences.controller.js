/**
 * Fichier     : src/controllers/absences.controller.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : CRUD des absences d'une matière. Une absence a une date,
 *               un motif facultatif et un nombre de périodes (1 par défaut).
 *               Routes : /api/matieres/:matiereId/absences.
 */

const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const valider = require('../utils/validation');
const { verifierMatiere } = require('../utils/matiere');

const COLONNES = 'id, date, motif, periodes, matiere_id';

/**
 * Lit et contrôle les champs d'une absence.
 * @returns {{date: string, motif: string|null, periodes: number}}
 */
function lireChamps(req) {
    const donnees = valider.corps(req);
    return {
        date: valider.date(donnees.date, 'date'),
        motif: valider.texteOptionnel(donnees.motif, 'motif', 255),
        periodes: valider.entier(donnees.periodes, 'periodes', 1, 12, 1),
    };
}

/**
 * Contrôle la matière, puis renvoie l'absence demandée ou une 404.
 * @returns {Promise<{matiereId: number, absence: object}>}
 */
async function trouverAbsence(req) {
    const matiereId = valider.identifiant(req.params.matiereId);
    const absenceId = valider.identifiant(req.params.absenceId);
    await verifierMatiere(matiereId, req.etudiantId);

    const [lignes] = await pool.query(
        `SELECT ${COLONNES} FROM absence WHERE id = ? AND matiere_id = ?`,
        [absenceId, matiereId],
    );
    if (lignes.length === 0) {
        throw new ApiError(404, 'Absence introuvable dans cette matière.');
    }
    return { matiereId, absence: lignes[0] };
}

/**
 * GET /api/matieres/:matiereId/absences : absences de la matière, par date.
 */
async function lister(req, res) {
    const matiereId = valider.identifiant(req.params.matiereId);
    await verifierMatiere(matiereId, req.etudiantId);

    const [lignes] = await pool.query(
        `SELECT ${COLONNES} FROM absence WHERE matiere_id = ? ORDER BY date, id`,
        [matiereId],
    );
    res.json(lignes);
}

/**
 * GET /api/matieres/:matiereId/absences/:absenceId : une absence.
 */
async function lire(req, res) {
    const { absence } = await trouverAbsence(req);
    res.json(absence);
}

/**
 * POST /api/matieres/:matiereId/absences : ajoute une absence.
 */
async function creer(req, res) {
    const matiereId = valider.identifiant(req.params.matiereId);
    await verifierMatiere(matiereId, req.etudiantId);
    const { date, motif, periodes } = lireChamps(req);

    const [resultat] = await pool.query(
        'INSERT INTO absence (date, motif, periodes, matiere_id) VALUES (?, ?, ?, ?)',
        [date, motif, periodes, matiereId],
    );
    res.status(201).json({ id: resultat.insertId, date, motif, periodes, matiere_id: matiereId });
}

/**
 * PUT /api/matieres/:matiereId/absences/:absenceId : remplace une absence.
 */
async function modifier(req, res) {
    const { matiereId, absence } = await trouverAbsence(req);
    const { date, motif, periodes } = lireChamps(req);

    await pool.query(
        'UPDATE absence SET date = ?, motif = ?, periodes = ? WHERE id = ?',
        [date, motif, periodes, absence.id],
    );
    res.json({ id: absence.id, date, motif, periodes, matiere_id: matiereId });
}

/**
 * DELETE /api/matieres/:matiereId/absences/:absenceId : supprime une absence.
 */
async function supprimer(req, res) {
    const { absence } = await trouverAbsence(req);
    await pool.query('DELETE FROM absence WHERE id = ?', [absence.id]);
    res.json({ message: 'Absence supprimée.' });
}

module.exports = { lister, lire, creer, modifier, supprimer };
