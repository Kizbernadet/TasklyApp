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

// Importation des modules
import 'dotenv/config';
import { randomUUID } from "node:crypto";

const baseUrl = process.env.API_URL || `http://localhost:${process.env.PORT || 8080}`;

// Administrateur testeur (utilisé comme repli si TEST_ADMIN_* n'est pas défini dans .env)
const ADMIN_ACCOUNTS = {
    email: "admin@taskly.com",
    password: "admin_password_123"
};

// Récupère les variables d'environnement si présentes, sinon utilise ADMIN_ACCOUNTS
const adminCredentials = {
    email: process.env.TEST_ADMIN_EMAIL || ADMIN_ACCOUNTS.email,
    password: process.env.TEST_ADMIN_PASSWORD || ADMIN_ACCOUNTS.password
};

const LOGIN_URL = `${baseUrl}/auth/login`; 
const LOGOUT_URL = `${baseUrl}/auth/logout`; 
const SIGNUP_URL = `${baseUrl}/auth/signup`; 


const FORGOT_PASSWORD_URL = `${baseUrl}/auth/forgot-password`;
const RESET_PASSWORD_URL = `${baseUrl}/auth/reset-password`;

const TEST_ACCOUNTS = {
    "invalid_pwd_user" : {
        "email": "admin@taskly.com", 
        "password" : "invalid_password"
    }, 
    "invalid_address_user" : {
        "email": "invalidaddress@taskly.com", 
        "password" : "admin_password_123"
    }
}

const generateTestUser = () => {
    const id = randomUUID();

    return {
        email: `test-${id}@taskly.com`,
        password: "test_password_000",
        firstname: "Test",
        lastname: "User"
    };
};

const signupUser = generateTestUser();

const EXISTING_USER = {
    email: adminCredentials.email,
    password: adminCredentials.password
};


describe("TASKLY - Vérification sur l'authentification | Compte avec des données correctes", () => {

    test("Le serveur doit répondre correctement", async () => {

        // --- 1. ARRANGE : Définition des identifiants valides ---
        const credentials = {
            email: adminCredentials.email,
            password: adminCredentials.password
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

        expect(data.user.email).toBe(adminCredentials.email);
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
            email: TEST_ACCOUNTS.invalid_address_user.email,
            password: TEST_ACCOUNTS.invalid_address_user.password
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
            email: TEST_ACCOUNTS.invalid_pwd_user.email,
            password: TEST_ACCOUNTS.invalid_pwd_user.password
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
            email: adminCredentials.email,
            password: adminCredentials.password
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
        // --- 1. ARRANGE ---
        const payload = { email: adminCredentials.email };

        // --- 2. ACT ---
        const response = await fetch(FORGOT_PASSWORD_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await response.json();

        // --- 3. ASSERT ---
        // TODO : compléter les assertions (statut 200 et message neutre attendu)
    });

    test("POST /auth/forgot-password doit retourner 200 même si l'adresse e-mail n'existe pas", async () => {
        // --- 1. ARRANGE ---
        const payload = { email: TEST_ACCOUNTS.invalid_address_user.email };

        // --- 2. ACT ---
        const response = await fetch(FORGOT_PASSWORD_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await response.json();

        // --- 3. ASSERT ---
        // TODO : compléter les assertions (statut 200 et même réponse neutre)
    });

    test("POST /auth/reset-password doit rejeter un jeton invalide ou expiré (400)", async () => {
        // --- 1. ARRANGE ---
        const payload = {
            token: "jeton-invalide-ou-expire",
            newPassword: "New_Password_123!"
        };

        // --- 2. ACT ---
        const response = await fetch(RESET_PASSWORD_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        // --- 3. ASSERT ---
        // TODO : compléter les assertions (statut 400 et message d'erreur attendu)
    });

    test("POST /auth/reset-password doit mettre à jour le mot de passe et permettre la connexion (200)", async () => {
        // --- 1. ARRANGE ---
        // Récupérer ou fournir un jeton valide généré pour un compte de test + nouveau mot de passe

        // --- 2. ACT ---
        // Appeler POST /auth/reset-password, puis tester POST /auth/login avec le nouveau mot de passe

        // --- 3. ASSERT ---
        // TODO : compléter les assertions (200 sur reset-password, 200 sur login avec nouveau mot de passe)
    });

});