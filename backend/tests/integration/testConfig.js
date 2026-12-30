/**
 * @fileoverview Configuration centralisee des tests d'intégration Taskly.
 *
 * Ce fichier joue le même rôle qu'un fichier d'environnement pour les tests :
 * chaque suite importe ses données depuis ici au lieu de dupliquer les identifiants,
 * les URLs ou les valeurs prévues par le reset/seed.
 *
 * Les valeurs lues depuis `.env` doivent rester cohérentes avec config/reset_seed_db.js.
 * Les valeurs de repli permettent uniquement les tests locaux en développement.
 * Elles ne doivent pas être utilisées comme secrets de production.
 */

import "dotenv/config";
import { randomInt, randomUUID } from "node:crypto";



// ============================================================================
// CONFIGURATION DU SERVEUR ET DES URLs
// ============================================================================

// --- ARRANGE / CONFIGURATION ---
// BACKEND_URL est la variable documentée dans .env.
// API_URL reste accepté pour assurer la compatibilité avec d'anciens fichiers.
// Le repli utilise le port Express local ou 8080.
export const BASE_URL =
    process.env.API_URL ||
    process.env.BACKEND_URL ||
    `http://localhost:${process.env.PORT || 8080}`;

export const AUTH_ROUTES = {
    login: `${BASE_URL}/auth/login`,
    logout: `${BASE_URL}/auth/logout`,
    signup: `${BASE_URL}/auth/signup`,
    forgotPassword: `${BASE_URL}/auth/forgot-password`,
    resetPassword: `${BASE_URL}/auth/reset-password`
};

export const CATEGORY_ROUTES = {
    test: `${BASE_URL}/categories/test`,
    create: `${BASE_URL}/categories/`,
    getAll: `${BASE_URL}/categories/`,
    update: `${BASE_URL}/categories/:id`,
    delete: `${BASE_URL}/categories/:id`
};

export const SERVER_ROUTES = {
    test: `${BASE_URL}/test`
};


// ============================================================================
// COMPTES CRÉÉS PAR config/reset_seed_db.js
// ============================================================================

// Rôle admin : utilisé pour les tests d'authentification et les routes
// nécessitant le compte administrateur de référence.
export const ADMIN_CREDENTIALS = {
    email: process.env.ADMIN_EMAIL || "admin@taskly.com",
    password: process.env.ADMIN_PWD || "admin_password_123"
};

// Premier utilisateur standard : utilisé pour les catégories, notes et tâches
// appartenant à l'utilisateur principal des tests d'intégration.
export const TEST_USER_CREDENTIALS = {
    email: process.env.TEST_USER_EMAIL || "test@taskly.com",
    password: process.env.TEST_USER_PWD || "test_password_123"
};

// Second utilisateur standard : utilisé pour vérifier l'isolation des données
// et les accès interdits (404/403) entre deux comptes.
export const TEST_USER2_CREDENTIALS = {
    email: process.env.TEST_USER2_EMAIL || "user2@taskly.com",
    password: process.env.TEST_USER2_PWD || "test_password_123"
};


// ============================================================================
// DONNÉES INVALIDES ET COMPTES NON EXISTANTS
// ============================================================================

// Ces données ne sont jamais insérées par reset_seed_db.js.
// Elles servent uniquement à vérifier les réponses d'erreur sécurisées.
export const INVALID_TEST_ACCOUNTS = {
    unknownEmail: {
        email: "invalidaddress@taskly.com",
        password: ADMIN_CREDENTIALS.password
    },
    invalidPassword: {
        email: ADMIN_CREDENTIALS.email,
        password: "invalid_password"
    }
};


// ============================================================================
// COULEURS ET DONNÉES SEEDÉES
// ============================================================================

// Liste strictement identique à la validation isIn du modèle Category.
export const CATEGORY_COLORS = [
    "#FFFFFF",
    "#2563EB",
    "#10B981",
    "#EF4444",
    "#F59E0B",
    "#8B5CF6",
    "#64748B"
];

export const SEEDED_CATEGORY_NAMES = {
    work: "Travail",
    leisure: "Loisirs",
    secondUserProject: "Projets User 2",
    administration: "Administration"
};


// ============================================================================
// GÉNÉRATEURS DE DONNÉES UNIQUES
// ============================================================================

// --- ARRANGE ---
// Génère une catégorie unique afin d'éviter les erreurs de doublon entre suites.
export function generateTestCategory() {
    const id = randomUUID();
    const randomIndex = Math.floor(Math.random() * CATEGORY_COLORS.length);

    return {
        name: `test-category-${id}`,
        color: CATEGORY_COLORS[randomIndex]
    };
}

// --- ARRANGE ---
// Génère un compte unique pour les tests d'inscription réussis.
export function generateTestUser() {
    const id = randomUUID();

    return {
        email: `test-${id}@taskly.com`,
        password: "test_password_000",
        firstname: "Test",
        lastname: "User"
    };
}


// ==============================================================================
// Rôle : Générer un nouveau mot de passe aléatoire simple mais conforme à la
//        règle de longueur minimale (8+ caractères), différent du mot de passe
//        précédent afin de valider un véritable changement de mot de passe.
// Thématique : Génération centralisée de données de test.
// Usage : Importé dans les suites de test d'intégration (ex. `auth.test.js`)
//         pour tester `POST /auth/reset-password` avec un mot de passe affiché
//         en console.
// ==============================================================================
export function generateSimpleRandomPassword(previousPassword = "") {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
    let generated = "";

    do {
        const randomPart = Array.from({ length: 10 }, () => {
            const idx = randomInt(0, chars.length);
            return chars[idx];
        }).join("");
        generated = `Taskly${randomPart}1!`;
    } while (generated === previousPassword);

    return generated;
}


