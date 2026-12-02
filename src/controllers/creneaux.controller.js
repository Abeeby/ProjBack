/**
 * Fichier     : src/controllers/creneaux.controller.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Horaire de la semaine. Un créneau = un cours d'une
 *               matière un jour donné (1 = lundi ... 5 = vendredi), avec
 *               heure de début, heure de fin, salle et prof.
 *               Routes : /api/matieres/:matiereId/creneaux, et
 *               /api/horaire pour voir toute la semaine d'un coup.
 */

const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const valider = require('../utils/validation');
const { verifierMatiere } = require('../utils/matiere');

const NOMS_JOURS = ['', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'];

// MySQL renvoie les heures en HH:MM:SS : on garde HH:MM, plus lisible.
const COLONNES = `id, jour, TIME_FORMAT(heure_debut, '%H:%i') AS heure_debut,
                  TIME_FORMAT(heure_fin, '%H:%i') AS heure_fin, salle, prof, matiere_id`;

/**
 * Ajoute le nom du jour en toutes lettres à un créneau.
 * @param {object} creneau
 * @returns {object}
 */
function avecNomDuJour(creneau) {
    return { ...creneau, nom_jour: NOMS_JOURS[creneau.jour] };
}

/**
 * Lit et contrôle les champs d'un créneau.
 * La fin doit être après le début (comparaison de textes HH:MM).
 */
function lireChamps(req) {
    const donnees = valider.corps(req);
    const champs = {
        jour: valider.entier(donnees.jour, 'jour', 1, 5),
        heure_debut: valider.heure(donnees.heure_debut, 'heure_debut'),
        heure_fin: valider.heure(donnees.heure_fin, 'heure_fin'),
        salle: valider.texteOptionnel(donnees.salle, 'salle', 20),
        prof: valider.texteOptionnel(donnees.prof, 'prof', 100),
    };
    if (champs.heure_fin <= champs.heure_debut) {
        throw new ApiError(400, 'L\'heure de fin doit être après l\'heure de début.');
    }
    return champs;
}

/**
 * Contrôle la matière, puis renvoie le créneau demandé ou une 404.
 * @returns {Promise<{matiereId: number, creneau: object}>}
 */
async function trouverCreneau(req) {
    const matiereId = valider.identifiant(req.params.matiereId);
    const creneauId = valider.identifiant(req.params.creneauId);
    await verifierMatiere(matiereId, req.etudiantId);

    const [lignes] = await pool.query(
        `SELECT ${COLONNES} FROM creneau WHERE id = ? AND matiere_id = ?`,
        [creneauId, matiereId],
    );
    if (lignes.length === 0) {
        throw new ApiError(404, 'Créneau introuvable dans cette matière.');
    }
    return { matiereId, creneau: lignes[0] };
}

/**
 * GET /api/horaire : tous les créneaux de l'élève, du lundi au vendredi,
 * avec le code et le nom de la matière. C'est la vue « calendrier ».
 */
async function horaire(req, res) {
    const [lignes] = await pool.query(
        `SELECT c.id, c.jour, TIME_FORMAT(c.heure_debut, '%H:%i') AS heure_debut,
                TIME_FORMAT(c.heure_fin, '%H:%i') AS heure_fin, c.salle, c.prof,
                c.matiere_id, m.code AS matiere_code, m.nom AS matiere_nom
         FROM creneau c
         JOIN matiere m ON m.id = c.matiere_id
         WHERE m.etudiant_id = ?
         ORDER BY c.jour, c.heure_debut`,
        [req.etudiantId],
    );
    res.json(lignes.map(avecNomDuJour));
}

/**
 * GET /api/matieres/:matiereId/creneaux : créneaux d'une matière.
 */
async function lister(req, res) {
    const matiereId = valider.identifiant(req.params.matiereId);
    await verifierMatiere(matiereId, req.etudiantId);

    const [lignes] = await pool.query(
        `SELECT ${COLONNES} FROM creneau WHERE matiere_id = ? ORDER BY jour, heure_debut`,
        [matiereId],
    );
    res.json(lignes.map(avecNomDuJour));
}

/**
 * GET /api/matieres/:matiereId/creneaux/:creneauId : un créneau.
 */
async function lire(req, res) {
    const { creneau } = await trouverCreneau(req);
    res.json(avecNomDuJour(creneau));
}

/**
 * POST /api/matieres/:matiereId/creneaux : ajoute un créneau.
 */
async function creer(req, res) {
    const matiereId = valider.identifiant(req.params.matiereId);
    await verifierMatiere(matiereId, req.etudiantId);
    const c = lireChamps(req);

    const [resultat] = await pool.query(
        'INSERT INTO creneau (jour, heure_debut, heure_fin, salle, prof, matiere_id) VALUES (?, ?, ?, ?, ?, ?)',
        [c.jour, c.heure_debut, c.heure_fin, c.salle, c.prof, matiereId],
    );
    res.status(201).json(avecNomDuJour({ id: resultat.insertId, ...c, matiere_id: matiereId }));
}

/**
 * PUT /api/matieres/:matiereId/creneaux/:creneauId : remplace un créneau.
 */
async function modifier(req, res) {
    const { matiereId, creneau } = await trouverCreneau(req);
    const c = lireChamps(req);

    await pool.query(
        'UPDATE creneau SET jour = ?, heure_debut = ?, heure_fin = ?, salle = ?, prof = ? WHERE id = ?',
        [c.jour, c.heure_debut, c.heure_fin, c.salle, c.prof, creneau.id],
    );
    res.json(avecNomDuJour({ id: creneau.id, ...c, matiere_id: matiereId }));
}

/**
 * DELETE /api/matieres/:matiereId/creneaux/:creneauId : supprime un créneau.
 */
async function supprimer(req, res) {
    const { creneau } = await trouverCreneau(req);
    await pool.query('DELETE FROM creneau WHERE id = ?', [creneau.id]);
    res.json({ message: 'Créneau supprimé.' });
}

module.exports = { horaire, lister, lire, creer, modifier, supprimer };
