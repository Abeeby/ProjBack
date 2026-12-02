/**
 * Fichier     : scripts/export-docs.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : « npm run docs » : écrit la documentation de l'API
 *               (générée depuis les commentaires du code) dans
 *               docs/openapi.json. Ce fichier s'ouvre dans Postman
 *               (Import) ou sur editor.swagger.io.
 */

const fs = require('fs');
const path = require('path');
const documentation = require('../src/config/swagger');

const destination = path.join(__dirname, '..', 'docs', 'openapi.json');
fs.writeFileSync(destination, `${JSON.stringify(documentation, null, 2)}\n`, 'utf8');

const nbRoutes = Object.values(documentation.paths)
    .reduce((total, chemin) => total + Object.keys(chemin).filter((cle) => cle !== 'parameters').length, 0);
console.log(`Documentation écrite dans docs/openapi.json (${nbRoutes} routes).`);
