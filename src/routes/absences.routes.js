/**
 * Fichier     : src/routes/absences.routes.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Routes des absences d'une matière (CRUD).
 *               mergeParams: true permet de lire :matiereId du routeur parent.
 */

const express = require('express');
const controleur = require('../controllers/absences.controller');

const router = express.Router({ mergeParams: true });

/**
 * @openapi
 * /api/matieres/{matiereId}/absences:
 *   parameters:
 *     - $ref: '#/components/parameters/matiereId'
 *   get:
 *     tags: [Absences]
 *     summary: Lister les absences d'une matière
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Absences triées par date
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Absence' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 *   post:
 *     tags: [Absences]
 *     summary: Ajouter une absence
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AbsenceEntree' }
 *     responses:
 *       201:
 *         description: Absence ajoutée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Absence' }
 *       400: { $ref: '#/components/responses/Invalide' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 */
router.get('/', controleur.lister);
router.post('/', controleur.creer);

/**
 * @openapi
 * /api/matieres/{matiereId}/absences/{absenceId}:
 *   parameters:
 *     - $ref: '#/components/parameters/matiereId'
 *     - { name: absenceId, in: path, required: true, schema: { type: integer }, description: Id de l'absence }
 *   get:
 *     tags: [Absences]
 *     summary: Voir une absence
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: L'absence
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Absence' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 *   put:
 *     tags: [Absences]
 *     summary: Modifier une absence
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AbsenceEntree' }
 *     responses:
 *       200:
 *         description: Absence modifiée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Absence' }
 *       400: { $ref: '#/components/responses/Invalide' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 *   delete:
 *     tags: [Absences]
 *     summary: Supprimer une absence
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Absence supprimée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Message' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 */
router.get('/:absenceId', controleur.lire);
router.put('/:absenceId', controleur.modifier);
router.delete('/:absenceId', controleur.supprimer);

module.exports = router;
