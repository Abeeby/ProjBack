/**
 * Fichier     : src/controllers/matieres.controller.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : CRUD des matières de l'élève connecté. Chaque matière
 *               est renvoyée avec un petit bilan : moyenne des notes,
 *               moyenne arrondie au demi-point, nombre de notes et total
 *               des périodes d'absence.
 */

const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const valider = require('../utils/validation');
const { verifierMatiere } = require('../utils/matiere');

// Requête commune : la matière + son bilan calculé par MySQL.
const SELECT_MATIERE_AVEC_BILAN = `
    SELECT m.id, m.code, m.nom,
           (SELECT ROUND(AVG(n.valeur), 2) FROM note n WHERE n.matiere_id = m.id) AS moyenne,
           (SELECT COUNT(*) FROM note n WHERE n.matiere_id = m.id) AS nb_notes,
           (SELECT COALESCE(SUM(a.periodes), 0) FROM absence a WHERE a.matiere_id = m.id) AS periodes_absence
    FROM matiere m
    WHERE m.etudiant_id = ?`;

/**
 * Ajoute la moyenne arrondie au demi-point (5.24 donne 5, 5.25 donne 5.5).
 * @param {object} matiere Ligne renvoyée par MySQL
 * @returns {object}
 */
function avecMoyenneArrondie(matiere) {
    const moyenne = matiere.moyenne === null ? null : Number(matiere.moyenne);
    return {
        ...matiere,
        moyenne,
        moyenne_arrondie: moyenne === null ? null : Math.round(moyenne * 2) / 2,
        periodes_absence: Number(matiere.periodes_absence),
    };
}

/**
 * Lit et contrôle les champs d'une matière envoyés par le client.
 * @returns {{code: string, nom: string}}
 */
function lireChamps(req) {
    const donnees = valider.corps(req);
    return {
        code: valider.texteObligatoire(donnees.code, 'code', 20).toUpperCase(),
        nom: valider.texteObligatoire(donnees.nom, 'nom', 100),
    };
}

/**
 * Lance une 409 si l'élève a déjà une autre matière avec ce code.
 * @param {number|null} idIgnore Id de la matière en cours de modification
 */
async function refuserCodeEnDouble(code, etudiantId, idIgnore = null) {
    const [lignes] = await pool.query(
        'SELECT id FROM matiere WHERE etudiant_id = ? AND code = ? AND id <> ?',
        [etudiantId, code, idIgnore ?? 0],
    );
    if (lignes.length > 0) {
        throw new ApiError(409, `Vous avez déjà une matière avec le code « ${code} ».`);
    }
}

/**
 * Relit une matière avec son bilan (après création ou modification).
 */
async function lireAvecBilan(matiereId, etudiantId) {
    const [lignes] = await pool.query(`${SELECT_MATIERE_AVEC_BILAN} AND m.id = ?`, [etudiantId, matiereId]);
    return avecMoyenneArrondie(lignes[0]);
}

/**
 * GET /api/matieres : toutes les matières de l'élève, triées par code.
 */
async function lister(req, res) {
    const [lignes] = await pool.query(`${SELECT_MATIERE_AVEC_BILAN} ORDER BY m.code`, [req.etudiantId]);
    res.json(lignes.map(avecMoyenneArrondie));
}

/**
 * GET /api/matieres/:matiereId : une matière avec son bilan.
 */
async function lire(req, res) {
    const matiereId = valider.identifiant(req.params.matiereId);
    await verifierMatiere(matiereId, req.etudiantId);
    res.json(await lireAvecBilan(matiereId, req.etudiantId));
}

/**
 * POST /api/matieres : crée une matière.
 */
async function creer(req, res) {
    const { code, nom } = lireChamps(req);
    await refuserCodeEnDouble(code, req.etudiantId);

    const [resultat] = await pool.query(
        'INSERT INTO matiere (code, nom, etudiant_id) VALUES (?, ?, ?)',
        [code, nom, req.etudiantId],
    );
    res.status(201).json(await lireAvecBilan(resultat.insertId, req.etudiantId));
}

/**
 * PUT /api/matieres/:matiereId : remplace le code et le nom.
 */
async function modifier(req, res) {
    const matiereId = valider.identifiant(req.params.matiereId);
    await verifierMatiere(matiereId, req.etudiantId);
    const { code, nom } = lireChamps(req);
    await refuserCodeEnDouble(code, req.etudiantId, matiereId);

    await pool.query(
        'UPDATE matiere SET code = ?, nom = ? WHERE id = ? AND etudiant_id = ?',
        [code, nom, matiereId, req.etudiantId],
    );
    res.json(await lireAvecBilan(matiereId, req.etudiantId));
}

/**
 * DELETE /api/matieres/:matiereId : supprime la matière.
 * MySQL supprime aussi ses notes, absences et créneaux (ON DELETE CASCADE).
 */
async function supprimer(req, res) {
    const matiereId = valider.identifiant(req.params.matiereId);
    const matiere = await verifierMatiere(matiereId, req.etudiantId);

    await pool.query('DELETE FROM matiere WHERE id = ? AND etudiant_id = ?', [matiereId, req.etudiantId]);
    res.json({ message: `Matière « ${matiere.code} » supprimée, avec ses notes, absences et créneaux.` });
}

module.exports = { lister, lire, creer, modifier, supprimer };
