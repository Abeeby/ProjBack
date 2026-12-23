/**
 * Fichier     : src/config/swagger.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Génère la documentation de l'API à partir des
 *               commentaires « @openapi » écrits dans src/routes/*.js.
 *               La doc est visible sur http://localhost:3000/api-docs
 *               et exportable en JSON avec « npm run docs ».
 */

const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'Agenda de l\'étudiant : API',
            version: '1.0.0',
            description: 'API REST pour suivre ses matières, ses notes, ses absences et son horaire. '
                + 'Projet ProjBackend, SI-CA2a, CPNV. Auteur : Amin Torrisi.',
        },
        servers: [{ url: 'http://localhost:3000' }],
        components: {
            securitySchemes: {
                bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
            },
            schemas: {
                Erreur: {
                    type: 'object',
                    properties: { message: { type: 'string', example: 'Matière introuvable.' } },
                },
                Message: {
                    type: 'object',
                    properties: { message: { type: 'string', example: 'Note supprimée.' } },
                },
                Etudiant: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        nom: { type: 'string', example: 'Torrisi' },
                        prenom: { type: 'string', example: 'Amin' },
                        email: { type: 'string', example: 'amin@example.ch' },
                    },
                },
                Matiere: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 3 },
                        code: { type: 'string', example: 'C295' },
                        nom: { type: 'string', example: 'Réaliser le backend d\'une application' },
                        moyenne: { type: 'number', nullable: true, example: 5.17 },
                        moyenne_arrondie: { type: 'number', nullable: true, example: 5 },
                        nb_notes: { type: 'integer', example: 3 },
                        periodes_absence: { type: 'integer', example: 2 },
                    },
                },
                MatiereEntree: {
                    type: 'object',
                    required: ['code', 'nom'],
                    properties: {
                        code: { type: 'string', maxLength: 20, example: 'C295' },
                        nom: { type: 'string', maxLength: 100, example: 'Réaliser le backend d\'une application' },
                    },
                },
                Note: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 7 },
                        valeur: { type: 'number', example: 5.5 },
                        sujet: { type: 'string', example: 'Test Express' },
                        date: { type: 'string', format: 'date', example: '2026-12-02' },
                        matiere_id: { type: 'integer', example: 3 },
                    },
                },
                NoteEntree: {
                    type: 'object',
                    required: ['valeur', 'sujet', 'date'],
                    properties: {
                        valeur: { type: 'number', minimum: 1, maximum: 6, example: 5.5 },
                        sujet: { type: 'string', maxLength: 100, example: 'Test Express' },
                        date: { type: 'string', format: 'date', example: '2026-12-02' },
                    },
                },
                Absence: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 4 },
                        date: { type: 'string', format: 'date', example: '2026-11-25' },
                        motif: { type: 'string', nullable: true, example: 'Maladie' },
                        periodes: { type: 'integer', example: 2 },
                        matiere_id: { type: 'integer', example: 3 },
                    },
                },
                AbsenceEntree: {
                    type: 'object',
                    required: ['date'],
                    properties: {
                        date: { type: 'string', format: 'date', example: '2026-11-25' },
                        motif: { type: 'string', maxLength: 255, example: 'Maladie' },
                        periodes: { type: 'integer', minimum: 1, maximum: 12, default: 1, example: 2 },
                    },
                },
                Creneau: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 2 },
                        jour: { type: 'integer', example: 3 },
                        nom_jour: { type: 'string', example: 'mercredi' },
                        heure_debut: { type: 'string', example: '08:00' },
                        heure_fin: { type: 'string', example: '09:35' },
                        salle: { type: 'string', nullable: true, example: 'C313' },
                        prof: { type: 'string', nullable: true, example: 'V. Seretan' },
                        matiere_id: { type: 'integer', example: 3 },
                    },
                },
                CreneauEntree: {
                    type: 'object',
                    required: ['jour', 'heure_debut', 'heure_fin'],
                    properties: {
                        jour: { type: 'integer', minimum: 1, maximum: 5, description: '1 = lundi, 5 = vendredi', example: 3 },
                        heure_debut: { type: 'string', example: '08:00' },
                        heure_fin: { type: 'string', example: '09:35' },
                        salle: { type: 'string', maxLength: 20, example: 'C313' },
                        prof: { type: 'string', maxLength: 100, example: 'V. Seretan' },
                    },
                },
            },
            responses: {
                NonConnecte: {
                    description: 'Token manquant, invalide ou expiré',
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/Erreur' } } },
                },
                Invalide: {
                    description: 'Données envoyées invalides',
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/Erreur' } } },
                },
                Introuvable: {
                    description: 'Ressource introuvable (ou appartenant à un autre élève)',
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/Erreur' } } },
                },
            },
            parameters: {
                matiereId: { name: 'matiereId', in: 'path', required: true, schema: { type: 'integer' }, description: 'Id de la matière' },
            },
        },
    },
.replaceAll('\\', '/')    apis: [path.join(__dirname, '..', 'routes', '*.js')],
};

module.exports = swaggerJsdoc(options);
