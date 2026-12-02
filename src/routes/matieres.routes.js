/**
 * Fichier     : src/routes/matieres.routes.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Routes des matières (CRUD). Toutes demandent un token :
 *               le middleware verifierToken est appliqué à tout le routeur
 *               dans app.js. Les notes, absences et créneaux sont
 *               branchés ici, sous /api/matieres/:matiereId/...
 */

const express = require('express');
const controleur = require('../controllers/matieres.controller');
const notesRoutes = require('./notes.routes');
const absencesRoutes = require('./absences.routes');
const creneauxRoutes = require('./creneaux.routes');

const router = express.Router();

/**
 * @openapi
 * /api/matieres:
 *   get:
 *     tags: [Matières]
 *     summary: Lister ses matières (avec moyenne et absences)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Liste des matières, triées par code
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Matiere' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *   post:
 *     tags: [Matières]
 *     summary: Créer une matière
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/MatiereEntree' }
 *     responses:
 *       201:
 *         description: Matière créée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Matiere' }
 *       400: { $ref: '#/components/responses/Invalide' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       409:
 *         description: L'élève a déjà une matière avec ce code
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Erreur' }
 */
router.get('/', controleur.lister);
router.post('/', controleur.creer);

/**
 * @openapi
 * /api/matieres/{matiereId}:
 *   parameters:
 *     - $ref: '#/components/parameters/matiereId'
 *   get:
 *     tags: [Matières]
 *     summary: Voir une matière et son bilan
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: La matière
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Matiere' }
 *       400: { $ref: '#/components/responses/Invalide' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 *   put:
 *     tags: [Matières]
 *     summary: Modifier une matière
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/MatiereEntree' }
 *     responses:
 *       200:
 *         description: Matière modifiée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Matiere' }
 *       400: { $ref: '#/components/responses/Invalide' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 *       409:
 *         description: L'élève a déjà une autre matière avec ce code
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Erreur' }
 *   delete:
 *     tags: [Matières]
 *     summary: Supprimer une matière (et ses notes, absences, créneaux)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Matière supprimée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Message' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 */
router.get('/:matiereId', controleur.lire);
router.put('/:matiereId', controleur.modifier);
router.delete('/:matiereId', controleur.supprimer);

// Sous-ressources d'une matière
router.use('/:matiereId/notes', notesRoutes);
router.use('/:matiereId/absences', absencesRoutes);
router.use('/:matiereId/creneaux', creneauxRoutes);

module.exports = router;
