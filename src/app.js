/**
 * Fichier     : src/app.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Assemble l'application Express : lecture du JSON,
 *               documentation, routes publiques (compte), routes
 *               protégées par le token, puis gestion des erreurs.
 *               L'ordre des app.use() compte : Express les essaie de
 *               haut en bas.
 */

const express = require('express');
const swaggerUi = require('swagger-ui-express');
const documentation = require('./config/swagger');
const verifierToken = require('./middlewares/auth');
const { routeIntrouvable, gestionnaireErreurs } = require('./middlewares/errors');
const authRoutes = require('./routes/auth.routes');
const matieresRoutes = require('./routes/matieres.routes');
const horaireRoutes = require('./routes/horaire.routes');

const app = express();

// Lit le corps JSON des requêtes et le place dans req.body
app.use(express.json());

// Page d'accueil : vérifie rapidement que l'API tourne
app.get('/', (req, res) => {
    res.json({ message: 'API Agenda de l\'étudiant en ligne.', documentation: '/api-docs' });
});

// Documentation générée depuis les commentaires des routes
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(documentation));

// Routes publiques : inscription et connexion (/moi est protégée dans le fichier)
app.use('/api/auth', authRoutes);

// Routes protégées : le token est vérifié avant d'entrer
app.use('/api/matieres', verifierToken, matieresRoutes);
app.use('/api/horaire', verifierToken, horaireRoutes);

// Toujours en dernier : route inconnue, puis erreurs
app.use(routeIntrouvable);
app.use(gestionnaireErreurs);

module.exports = app;
