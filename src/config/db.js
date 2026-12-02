/**
 * Fichier     : src/config/db.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Connexion à MySQL. On crée un « pool » : un petit
 *               groupe de connexions réutilisées, pour ne pas ouvrir
 *               une nouvelle connexion à chaque requête.
 */

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'db_agenda_etudiant',
    connectionLimit: 10,
    // UTF-8 complet : accents (é, à, ç) et caractères spéciaux
    charset: 'utf8mb4',
    // Les dates restent des textes "AAAA-MM-JJ" (pas de décalage de fuseau horaire)
    dateStrings: true,
    // Les DECIMAL (notes) arrivent comme des nombres et pas comme du texte
    decimalNumbers: true,
});

module.exports = pool;
