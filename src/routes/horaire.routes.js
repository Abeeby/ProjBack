/**
 * Fichier     : src/routes/horaire.routes.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Route /api/horaire : tout l'horaire de la semaine de
 *               l'élève connecté, toutes matières confondues.
 */

const express = require('express');
const controleur = require('../controllers/creneaux.controller');

const router = express.Router();

/**
 * @openapi
 * /api/horaire:
 *   get:
 *     tags: [Créneaux]
 *     summary: Voir son horaire de la semaine (vue calendrier)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Tous les créneaux, du lundi au vendredi, avec la matière
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 allOf:
 *                   - $ref: '#/components/schemas/Creneau'
 *                   - type: object
 *                     properties:
 *                       matiere_code: { type: string, example: C295 }
 *                       matiere_nom: { type: string, example: Réaliser le backend d'une application }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 */
router.get('/', controleur.horaire);

module.exports = router;
