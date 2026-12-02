/**
 * Fichier     : src/routes/notes.routes.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Routes des notes d'une matière (CRUD).
 *               mergeParams: true permet de lire :matiereId, qui est
 *               défini dans le routeur parent (matieres.routes.js).
 */

const express = require('express');
const controleur = require('../controllers/notes.controller');

const router = express.Router({ mergeParams: true });

/**
 * @openapi
 * /api/matieres/{matiereId}/notes:
 *   parameters:
 *     - $ref: '#/components/parameters/matiereId'
 *   get:
 *     tags: [Notes]
 *     summary: Lister les notes d'une matière
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Notes triées par date
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Note' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 *   post:
 *     tags: [Notes]
 *     summary: Ajouter une note
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/NoteEntree' }
 *     responses:
 *       201:
 *         description: Note ajoutée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Note' }
 *       400: { $ref: '#/components/responses/Invalide' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 */
router.get('/', controleur.lister);
router.post('/', controleur.creer);

/**
 * @openapi
 * /api/matieres/{matiereId}/notes/{noteId}:
 *   parameters:
 *     - $ref: '#/components/parameters/matiereId'
 *     - { name: noteId, in: path, required: true, schema: { type: integer }, description: Id de la note }
 *   get:
 *     tags: [Notes]
 *     summary: Voir une note
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: La note
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Note' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 *   put:
 *     tags: [Notes]
 *     summary: Modifier une note
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/NoteEntree' }
 *     responses:
 *       200:
 *         description: Note modifiée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Note' }
 *       400: { $ref: '#/components/responses/Invalide' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 *   delete:
 *     tags: [Notes]
 *     summary: Supprimer une note
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Note supprimée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Message' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 */
router.get('/:noteId', controleur.lire);
router.put('/:noteId', controleur.modifier);
router.delete('/:noteId', controleur.supprimer);

module.exports = router;
