/**
 * Fichier     : src/routes/creneaux.routes.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Routes des créneaux d'une matière (CRUD).
 *               La vue de toute la semaine (/api/horaire) est dans
 *               horaire.routes.js.
 */

const express = require('express');
const controleur = require('../controllers/creneaux.controller');

const router = express.Router({ mergeParams: true });

/**
 * @openapi
 * /api/matieres/{matiereId}/creneaux:
 *   parameters:
 *     - $ref: '#/components/parameters/matiereId'
 *   get:
 *     tags: [Créneaux]
 *     summary: Lister les créneaux d'une matière
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Créneaux triés par jour puis par heure
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Creneau' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 *   post:
 *     tags: [Créneaux]
 *     summary: Ajouter un créneau à l'horaire
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreneauEntree' }
 *     responses:
 *       201:
 *         description: Créneau ajouté
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Creneau' }
 *       400: { $ref: '#/components/responses/Invalide' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 */
router.get('/', controleur.lister);
router.post('/', controleur.creer);

/**
 * @openapi
 * /api/matieres/{matiereId}/creneaux/{creneauId}:
 *   parameters:
 *     - $ref: '#/components/parameters/matiereId'
 *     - { name: creneauId, in: path, required: true, schema: { type: integer }, description: Id du créneau }
 *   get:
 *     tags: [Créneaux]
 *     summary: Voir un créneau
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Le créneau
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Creneau' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 *   put:
 *     tags: [Créneaux]
 *     summary: Modifier un créneau
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreneauEntree' }
 *     responses:
 *       200:
 *         description: Créneau modifié
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Creneau' }
 *       400: { $ref: '#/components/responses/Invalide' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 *   delete:
 *     tags: [Créneaux]
 *     summary: Supprimer un créneau
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Créneau supprimé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Message' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 *       404: { $ref: '#/components/responses/Introuvable' }
 */
router.get('/:creneauId', controleur.lire);
router.put('/:creneauId', controleur.modifier);
router.delete('/:creneauId', controleur.supprimer);

module.exports = router;
