/**
 * Fichier     : src/utils/validation.js
 * Projet      : Agenda de l'étudiant (ProjBackend, SI-CA2a)
 * Auteur      : Amin Torrisi
 * Date        : 02.12.2026
 * Description : Petites fonctions qui contrôlent les données envoyées
 *               par l'utilisateur. Chaque fonction renvoie la valeur
 *               nettoyée, ou lance une ApiError 400 avec un message
 *               qui dit exactement quel champ pose problème.
 */

const ApiError = require('./ApiError');

/**
 * Renvoie le corps JSON de la requête, ou une erreur 400 s'il manque.
 * @param {import('express').Request} req
 * @returns {object}
 */
function corps(req) {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        throw new ApiError(400, 'Le corps de la requête doit être un objet JSON.');
    }
    return req.body;
}

/**
 * Contrôle un identifiant passé dans l'URL (ex. /matieres/12).
 * @param {string} valeur
 * @returns {number}
 */
function identifiant(valeur) {
    const id = Number(valeur);
    if (!Number.isInteger(id) || id < 1) {
        throw new ApiError(400, `Identifiant invalide : « ${valeur} ».`);
    }
    return id;
}

/**
 * Texte obligatoire, non vide, de longueur maximale donnée.
 * @returns {string} Le texte sans espaces au début et à la fin
 */
function texteObligatoire(valeur, champ, longueurMax) {
    if (typeof valeur !== 'string' || valeur.trim() === '') {
        throw new ApiError(400, `Le champ « ${champ} » est obligatoire.`);
    }
    const texte = valeur.trim();
    if (texte.length > longueurMax) {
        throw new ApiError(400, `Le champ « ${champ} » ne doit pas dépasser ${longueurMax} caractères.`);
    }
    return texte;
}

/**
 * Texte facultatif : renvoie null s'il est absent ou vide.
 * @returns {string|null}
 */
function texteOptionnel(valeur, champ, longueurMax) {
    if (valeur === undefined || valeur === null || (typeof valeur === 'string' && valeur.trim() === '')) {
        return null;
    }
    return texteObligatoire(valeur, champ, longueurMax);
}

/**
 * Convertit en nombre ce que l'utilisateur envoie (5 ou "5").
 * @returns {number} NaN si ce n'est pas un nombre
 */
function enNombre(valeur) {
    if (typeof valeur === 'number') return valeur;
    if (typeof valeur === 'string' && valeur.trim() !== '') return Number(valeur);
    return NaN;
}

/**
 * Nombre (entier ou à virgule) compris entre min et max.
 * @returns {number}
 */
function nombre(valeur, champ, min, max) {
    const n = enNombre(valeur);
    if (!Number.isFinite(n) || n < min || n > max) {
        throw new ApiError(400, `Le champ « ${champ} » doit être un nombre entre ${min} et ${max}.`);
    }
    return n;
}

/**
 * Nombre entier compris entre min et max.
 * Si la valeur est absente et qu'une valeur par défaut existe, on la prend.
 * @returns {number}
 */
function entier(valeur, champ, min, max, parDefaut) {
    if ((valeur === undefined || valeur === null) && parDefaut !== undefined) {
        return parDefaut;
    }
    const n = enNombre(valeur);
    if (!Number.isInteger(n) || n < min || n > max) {
        throw new ApiError(400, `Le champ « ${champ} » doit être un nombre entier entre ${min} et ${max}.`);
    }
    return n;
}

/**
 * Date au format AAAA-MM-JJ qui existe vraiment (refuse le 2026-02-30).
 * @returns {string}
 */
function date(valeur, champ) {
    const format = /^(\d{4})-(\d{2})-(\d{2})$/;
    const morceaux = typeof valeur === 'string' ? valeur.match(format) : null;
    if (morceaux) {
        const [, annee, mois, jour] = morceaux.map(Number);
        const d = new Date(Date.UTC(annee, mois - 1, jour));
        if (d.getUTCFullYear() === annee && d.getUTCMonth() === mois - 1 && d.getUTCDate() === jour) {
            return valeur;
        }
    }
    throw new ApiError(400, `Le champ « ${champ} » doit être une date valide au format AAAA-MM-JJ.`);
}

/**
 * Heure au format HH:MM (ou HH:MM:SS), renvoyée en HH:MM.
 * @returns {string}
 */
function heure(valeur, champ) {
    const format = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/;
    if (typeof valeur !== 'string' || !format.test(valeur)) {
        throw new ApiError(400, `Le champ « ${champ} » doit être une heure au format HH:MM.`);
    }
    return valeur.slice(0, 5);
}

/**
 * Adresse e-mail simple (quelque chose@domaine.ext), mise en minuscules.
 * @returns {string}
 */
function email(valeur) {
    const texte = texteObligatoire(valeur, 'email', 100).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texte)) {
        throw new ApiError(400, 'Le champ « email » doit être une adresse e-mail valide.');
    }
    return texte;
}

module.exports = {
    corps,
    identifiant,
    texteObligatoire,
    texteOptionnel,
    nombre,
    entier,
    date,
    heure,
    email,
};
