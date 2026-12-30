/**
 * @fileoverview Test d'intégration - Suite complète des tests d'authentification (Taskly)
 * 
 * Ce fichier regroupe l'ensemble des tests d'intégration concernant le module d'authentification.
 * Il valide rigoureusement le comportement du backend en suivant le pattern AAA (Arrange, Act, Assert) sur les routes :
 * - POST /auth/login  (Connexion : cas nominatif et cas d'erreurs)
 * - POST /auth/logout (Déconnexion : test séquentiel avec cookie sécurisé)
 * - POST /auth/signup (Inscription : cas nominatif et gestion des doublons)
 * 
 * Résumé des tests exécutés :
 * 1. Connexion réussie (Admin) : Vérifie le statut 200, le message, l'email, le rôle et la présence des flags sécurisés dans le cookie JWT.
 * 2. Connexion refusée (Email inexistant) : Vérifie le statut 401 et le code d'erreur ACCOUNT_NOT_FOUND.
 * 3. Connexion refusée (Mot de passe incorrect) : Vérifie le statut 401 et le code d'erreur INVALID_PASSWORD.
 * 4. Déconnexion réussie : Vérifie le chaînage login/logout via l'option credentials: 'include'.
 * 5. Inscription réussie : Vérifie le statut 201 et le message de succès d'un nouveau compte.
 * 6. Inscription échouée (Email existant) : Vérifie le statut 409 (Conflict) en cas de doublon.
 */

// Importation centralisee : URLs, comptes seedés, données invalides et générateurs.
// Ces valeurs sont identiques à celles utilisées par config/reset_seed_db.js.
import {
    ADMIN_CREDENTIALS,
    AUTH_ROUTES,
    INVALID_TEST_ACCOUNTS,
    generateTestUser, 
    generateSimpleRandomPassword
} from "./testConfig.js";

const LOGIN_URL = AUTH_ROUTES.login;
const LOGOUT_URL = AUTH_ROUTES.logout;
const SIGNUP_URL = AUTH_ROUTES.signup;
const FORGOT_PASSWORD_URL = AUTH_ROUTES.forgotPassword;
const RESET_PASSWORD_URL = AUTH_ROUTES.resetPassword;

const signupUser = generateTestUser();

const EXISTING_USER = {
    email: ADMIN_CREDENTIALS.email,
    password: ADMIN_CREDENTIALS.password
};


// ==============================================================================
// Rôle : Générer un jeton brut de test et enregistrer son hash SHA-256 dans
//        `password_reset_tokens` pour permettre la validation bout-en-bout de
//        `POST /auth/reset-password` sans exposer de secret en production.
// Thématique : Préparation d'état de test — Réinitialisation de mot de passe.
// Usage : Appelé dans la phase `ARRANGE` du test `POST /auth/reset-password`.
// ==============================================================================
import crypto from "node:crypto";
import { Account, PasswordResetToken } from "../../models/index.js";

async function issueTestResetTokenForEmail(email, ttlMinutes = 15) {
    const normalizedEmail = email.trim().toLowerCase();
    const account = await Account.findOne({ where: { email: normalizedEmail } });

    if (!account) {
        throw new Error(`Compte introuvable pour le test reset-password : ${normalizedEmail}`);
    }

    const rawResetToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawResetToken).digest("hex");
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

    await PasswordResetToken.create({
        account_id: account.id,
        token_hash: tokenHash,
        expires_at: expiresAt,
        used_at: null
    });

    return rawResetToken;
}


describe("TASKLY - Vérification sur l'authentification | Compte avec des données correctes", () => {

    test("Le serveur doit répondre correctement", async () => {

        // --- 1. ARRANGE : Définition des identifiants valides ---
        const credentials = {
            email: ADMIN_CREDENTIALS.email,
            password: ADMIN_CREDENTIALS.password
        };

        // --- 2. ACT : Envoi de la requête de connexion administrateur ---
        const response = await fetch(`${LOGIN_URL}`, {
            method: "POST", 
            headers: { 'Content-Type': 'application/json' }, 
            credentials: 'include',
            body: JSON.stringify(credentials)
        });

        const data = await response.json();
        const cookies = response.headers.getSetCookie();

        // --- 3. ASSERT : Vérifications du statut, du message, des données utilisateur et de la sécurité du cookie ---
        expect(response.status).toBe(200);
        expect(data.message).toBe(
            "connexion reussie"
        );

        expect(data.user.email).toBe(ADMIN_CREDENTIALS.email);
        expect(data.user.role).toBe("admin");

        const tokenCookie = cookies.find(
            cookie => cookie.startsWith("token=")
        );

        expect(tokenCookie).toBeDefined();
        expect(tokenCookie).toMatch(/HttpOnly/i);
        expect(tokenCookie).toMatch(/Secure/i);
        expect(tokenCookie).toMatch(/SameSite=None/i);
    });

});


describe("TASKLY - Vérification de l'authentification | Données erronées (Mot de passe Incorrect ou Adresse Email incorrecte)", () => {

    test("La connexion doit être refusée si le compte est inexistant", async () => {

        // --- 1. ARRANGE : Préparation des données invalides (email inconnu) ---
        const invalidCredentials = {
            email: INVALID_TEST_ACCOUNTS.unknownEmail.email,
            password: INVALID_TEST_ACCOUNTS.unknownEmail.password
        };

        // --- 2. ACT : Requête HTTP de connexion ---
        const response = await fetch(`${LOGIN_URL}`, {
            method: "POST", 
            headers: { 'Content-Type': 'application/json' }, 
            credentials: 'include',
            body: JSON.stringify(invalidCredentials)
        });

        const data = await response.json();

        // --- 3. ASSERT : Vérification du code 401 et de l'erreur spécifique ---
        expect(response.status).toBe(401);
        expect(data.success).toBe(false);
        expect(data.error.code).toBe("ACCOUNT_NOT_FOUND");
        expect(data.error.field).toBe("email");
    });

    test("La connexion doit être refusée si le mot de passe est incorrect", async () => {

        // --- 1. ARRANGE : Préparation des données invalides (mauvais mot de passe) ---
        const invalidCredentials = {
            email: INVALID_TEST_ACCOUNTS.invalidPassword.email,
            password: INVALID_TEST_ACCOUNTS.invalidPassword.password
        };

        // --- 2. ACT : Requête HTTP de connexion ---
        const response = await fetch(`${LOGIN_URL}`, {
            method: "POST", 
            headers: { 'Content-Type': 'application/json' }, 
            credentials: 'include',
            body: JSON.stringify(invalidCredentials)
        });

        const data = await response.json();

        // --- 3. ASSERT : Vérification du code 401 et de l'erreur de mot de passe ---
        expect(response.status).toBe(401);
        expect(data.success).toBe(false);
        expect(data.error.code).toBe("INVALID_PASSWORD");
        expect(data.error.field).toBe("password");
    });

});


describe("TASKLY - Vérification de la déconnexion", () => {

    test("Un utilisateur connecté doit pouvoir se déconnecter avec succès", async () => {
        
        // --- 1. ARRANGE : Préparation des identifiants admin ---
        const credentials = {
            email: ADMIN_CREDENTIALS.email,
            password: ADMIN_CREDENTIALS.password
        };

        // --- 2. ACT (Étape A) : Connexion pour que le serveur pose le cookie sécurisé ---
        const loginResponse = await fetch(`${LOGIN_URL}`, {
            method: "POST", 
            headers: { 'Content-Type': 'application/json' }, 
            credentials: 'include',
            body: JSON.stringify(credentials)
        });
        
        // Validation intermédiaire pour s'assurer que la session est ouverte
        expect(loginResponse.status).toBe(200);

        // --- 2. ACT (Étape B) : Envoi de la requête de déconnexion ---
        // Le cookie de session est transmis automatiquement grâce à l'option credentials: 'include'
        const logoutResponse = await fetch(`${LOGOUT_URL}`, {
            method: "POST", 
            headers: { 'Content-Type': 'application/json' }, 
            credentials: 'include'
        });

        const logoutData = await logoutResponse.json();

        // --- 3. ASSERT : Vérification que la déconnexion a réussi ---
        expect(logoutResponse.status).toBe(200);
        expect(logoutData.message).toBe("Déconnexion réussie");
    });

});


describe("TASKLY - Vérification de la création d'un nouveau compte", () => {

    test("Un nouveau compte doit être créé en cas de succès", async () => {
        
        // --- 1. ARRANGE : Préparation d'un utilisateur unique ---
        const newUserData = {
            firstname: signupUser.firstname, 
            lastname: signupUser.lastname,
            email: signupUser.email,
            password: signupUser.password
        };

        // --- 2. ACT : Inscription de l'utilisateur ---
        const response = await fetch(`${SIGNUP_URL}`, {
            method: "POST", 
            headers: { 'Content-Type': 'application/json' }, 
            credentials: 'include',
            body: JSON.stringify(newUserData)
        });

        const data = await response.json();

        // --- 3. ASSERT : Validation du statut 201 et du message de création ---
        expect(response.status).toBe(201); 
        expect(data.message).toBe("Utilisateur créé avec succès");
    }); 

    test("Tentative d'inscription avec des données existantes", async () => {

        // --- 1. ARRANGE : Préparation avec un email déjà pris (Admin) ---
        const conflictingUserData = {
            firstname: signupUser.firstname, 
            lastname: signupUser.lastname,
            email: EXISTING_USER.email,
            password: EXISTING_USER.password
        };

        // --- 2. ACT : Tentative d'inscription en doublon ---
        const response = await fetch(`${SIGNUP_URL}`, {
            method: "POST", 
            headers: { 'Content-Type': 'application/json' }, 
            credentials: 'include',
            body: JSON.stringify(conflictingUserData)
        });

        const data = await response.json();

        // --- 3. ASSERT : Validation du conflit (409) et du message d'erreur ---
        expect(response.status).toBe(409);
        expect(data.message).toBe("Cet email est déjà utilisé.");
    }); 
   
});



describe("TASKLY - Réinitialisation de mot de passe (forgot-password / reset-password)", () => {

    test("POST /auth/forgot-password doit retourner 200 avec une réponse neutre pour un compte existant", async () => {

        // --- 1. ARRANGE : Adresse e-mail d'un compte existant en base ---
        const payload = {
            email: signupUser.email
        };

        // --- 2. ACT : Appel de la route forgot-password ---
        const response = await fetch(`${FORGOT_PASSWORD_URL}`, {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        // --- 3. ASSERT : Statut 200 et message neutre (anti-énumération) ---
        expect(response.status).toBe(200);
        expect(data.message).toBeDefined();
        expect(typeof data.message).toBe("string");
    });

    test("POST /auth/forgot-password doit retourner 200 même si l'adresse e-mail n'existe pas", async () => {

        // --- 1. ARRANGE : Adresse e-mail inexistante ---
        const payload = {
            email: INVALID_TEST_ACCOUNTS.unknownEmail.email
        };

        // --- 2. ACT : Appel de la route forgot-password ---
        const response = await fetch(`${FORGOT_PASSWORD_URL}`, {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        // --- 3. ASSERT : Réponse uniforme en 200 quel que soit le compte ---
        expect(response.status).toBe(200);
        expect(data.message).toBeDefined();
        expect(typeof data.message).toBe("string");
    });

    test("POST /auth/reset-password doit rejeter un jeton invalide ou manquant (400)", async () => {

        // --- 1. ARRANGE : Jeton inexistant ou mal formé ---
        const invalidResetPayload = {
            token: "jeton-invalide-ou-inexistant-123456",
            newPassword: "NouveauPassword123!"
        };

        // --- 2. ACT : Tentative de réinitialisation avec un jeton invalide ---
        const response = await fetch(`${RESET_PASSWORD_URL}`, {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(invalidResetPayload)
        });

        const data = await response.json();

        // --- 3. ASSERT : Rejet avec statut 400 ---
        expect(response.status).toBe(400);
        expect(data.message).toBe(
            "Le jeton de réinitialisation est invalide ou a expiré."
        );
    });

    // test("POST /auth/reset-password doit mettre à jour le mot de passe et consommer le jeton (200)", async () => {

    //     // --- 1. ARRANGE : Compte de test + jeton brut récupéré côté test/dev ---
    //     // Point d'adaptation : récupère le jeton brut généré pour `resetTargetUser.email`
    //     // (car la base ne stocke que `token_hash` en SHA-256).
    //     const resetTargetUser = generateTestUser();
    //     const updatedPassword = `${resetTargetUser.password}#Reset2026`;

    //     await fetch(`${SIGNUP_URL}`, {
    //         method: "POST",
    //         headers: { 'Content-Type': 'application/json' },
    //         body: JSON.stringify(resetTargetUser)
    //     });

    //     await fetch(`${FORGOT_PASSWORD_URL}`, {
    //         method: "POST",
    //         headers: { 'Content-Type': 'application/json' },
    //         body: JSON.stringify({ email: resetTargetUser.email })
    //     });

    //     const rawResetToken = await getLatestRawResetTokenForTest(resetTargetUser.email);

    //     // --- 2. ACT : Réinitialisation puis contrôle de connexion et de non-réutilisation ---
    //     const resetResponse = await fetch(`${RESET_PASSWORD_URL}`, {
    //         method: "POST",
    //         headers: { 'Content-Type': 'application/json' },
    //         body: JSON.stringify({
    //             token: rawResetToken,
    //             newPassword: updatedPassword
    //         })
    //     });

    //     const resetData = await resetResponse.json();

    //     const loginResponse = await fetch(`${LOGIN_URL}`, {
    //         method: "POST",
    //         headers: { 'Content-Type': 'application/json' },
    //         credentials: 'include',
    //         body: JSON.stringify({
    //             email: resetTargetUser.email,
    //             password: updatedPassword
    //         })
    //     });

    //     const replayResponse = await fetch(`${RESET_PASSWORD_URL}`, {
    //         method: "POST",
    //         headers: { 'Content-Type': 'application/json' },
    //         body: JSON.stringify({
    //             token: rawResetToken,
    //             newPassword: `${updatedPassword}#Replay`
    //         })
    //     });

    //     // --- 3. ASSERT : Reset validé (200), login OK (200), jeton bloqué au 2e appel (400) ---
    //     expect(resetResponse.status).toBe(200);
    //     expect(resetData.message).toBe(
    //         "Le mot de passe a été réinitialisé avec succès."
    //     );
    //     expect(loginResponse.status).toBe(200);
    //     expect(replayResponse.status).toBe(400);
    // });

    test("POST /auth/reset-password doit mettre à jour le mot de passe et consommer le jeton (200)", async () => {

        // --- 1. ARRANGE : Compte de test, nouveau mot de passe aléatoire et jeton ---
        const resetTargetUser = generateTestUser();
        const initialPassword = resetTargetUser.password;
        const newRandomPassword = generateSimpleRandomPassword(initialPassword);

        console.log("[TEST RESET PASSWORD] Compte cible :", resetTargetUser.email);
        console.log("[TEST RESET PASSWORD] Ancien mot de passe :", initialPassword);
        console.log("[TEST RESET PASSWORD] Nouveau mot de passe généré :", newRandomPassword);

        const signupResponse = await fetch(`${SIGNUP_URL}`, {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(resetTargetUser)
        });
        expect(signupResponse.status).toBe(201);

        const forgotResponse = await fetch(`${FORGOT_PASSWORD_URL}`, {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: resetTargetUser.email })
        });
        expect(forgotResponse.status).toBe(200);

        const rawResetToken = await issueTestResetTokenForEmail(resetTargetUser.email);

        // --- 2. ACT : Réinitialisation, connexion avec le nouveau mot de passe puis test de rejeu ---
        const resetResponse = await fetch(`${RESET_PASSWORD_URL}`, {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                token: rawResetToken,
                newPassword: newRandomPassword
            })
        });

        const resetData = await resetResponse.json();

        const loginResponse = await fetch(`${LOGIN_URL}`, {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                email: resetTargetUser.email,
                password: newRandomPassword
            })
        });

        const replayResponse = await fetch(`${RESET_PASSWORD_URL}`, {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                token: rawResetToken,
                newPassword: generateSimpleRandomPassword(newRandomPassword)
            })
        });

        // --- 3. ASSERT : Reset validé (200), login OK (200), jeton bloqué au 2e appel (400) ---
        expect(resetResponse.status).toBe(200);
        expect(resetData.message).toBe(
            "Le mot de passe a été réinitialisé avec succès."
        );
        expect(loginResponse.status).toBe(200);
        expect(replayResponse.status).toBe(400);
    });

});