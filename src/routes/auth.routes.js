/**
 * Fichier     : src/routes/auth.routes.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Routes des comptes : inscription, connexion et profil.
 *               Les commentaires @openapi servent à générer la doc.
 */

const express = require('express');
const verifierToken = require('../middlewares/auth');
const controleur = require('../controllers/auth.controller');

const router = express.Router();

/**
 * @openapi
 * /api/auth/inscription:
 *   post:
 *     tags: [Compte]
 *     summary: Créer un compte élève
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nom, prenom, email, mot_de_passe]
 *             properties:
 *               nom: { type: string, example: Torrisi }
 *               prenom: { type: string, example: Amin }
 *               email: { type: string, example: amin@example.ch }
 *               mot_de_passe: { type: string, minLength: 8, example: MotDePasse123 }
 *     responses:
 *       201:
 *         description: Compte créé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Etudiant' }
 *       400: { $ref: '#/components/responses/Invalide' }
 *       409:
 *         description: Un compte existe déjà avec cet e-mail
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Erreur' }
 */
router.post('/inscription', controleur.inscription);

/**
 * @openapi
 * /api/auth/connexion:
 *   post:
 *     tags: [Compte]
 *     summary: Se connecter et recevoir un token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, mot_de_passe]
 *             properties:
 *               email: { type: string, example: amin@example.ch }
 *               mot_de_passe: { type: string, example: MotDePasse123 }
 *     responses:
 *       200:
 *         description: Connexion réussie. Le token est à mettre dans l'en-tête Authorization.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token: { type: string }
 *                 etudiant: { $ref: '#/components/schemas/Etudiant' }
 *       400: { $ref: '#/components/responses/Invalide' }
 *       401:
 *         description: E-mail ou mot de passe incorrect
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Erreur' }
 */
router.post('/connexion', controleur.connexion);

/**
 * @openapi
 * /api/auth/moi:
 *   get:
 *     tags: [Compte]
 *     summary: Voir son profil
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Profil de l'élève connecté
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Etudiant' }
 *       401: { $ref: '#/components/responses/NonConnecte' }
 */
router.get('/moi', verifierToken, controleur.moi);

module.exports = router;
