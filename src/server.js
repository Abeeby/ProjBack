/**
 * Fichier     : src/server.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Point d'entrée (npm start). Charge le fichier .env,
 *               vérifie la configuration et la base de données, puis
 *               lance le serveur HTTP.
 */

// Doit être en premier : remplit process.env avec le contenu du .env
require('dotenv').config({ quiet: true });

const app = require('./app');
const pool = require('./config/db');

const PORT = Number(process.env.PORT) || 3000;

// Sans secret, n'importe qui pourrait fabriquer un token : on refuse de démarrer.
if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET manque dans le fichier .env. Copiez .env.example en .env et remplissez-le.');
    process.exit(1);
}

/**
 * Teste la connexion à MySQL puis démarre le serveur.
 */
async function demarrer() {
    try {
        await pool.query('SELECT 1');
        console.log(`Base de données « ${process.env.DB_NAME || 'db_agenda_etudiant'} » connectée.`);
    } catch (erreur) {
        // On démarre quand même : les routes répondront 503 tant que MySQL est absent.
        console.warn(`Attention : MySQL injoignable (${erreur.code}). Vérifiez le .env et que MySQL tourne.`);
    }

    app.listen(PORT, () => {
        console.log(`API démarrée sur http://localhost:${PORT}`);
        console.log(`Documentation : http://localhost:${PORT}/api-docs`);
    });
}

demarrer();
