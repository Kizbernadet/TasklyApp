/**
 * @fileoverview Test d'intégration - Suite des tests d'authentification (Taskly)
 * 
 * Ce fichier regroupe l'ensemble des tests d'intégration concernant le module d'authentification.
 * Il valide le comportement du backend sur les routes suivantes :
 * - POST /auth/login  (Connexion : cas nominatif et cas d'erreurs)
 * - POST /auth/logout (Déconnexion : en cours de construction)
 * - POST /auth/signup (Inscription : cas nominatif et gestion des doublons)
 * 
 * Résumé des tests exécutés :
 * 1. Connexion réussie (Admin) : Vérifie le statut 200, le message, l'email, le rôle et la présence des flags sécurisés dans le cookie JWT.
 * 2. Connexion refusée (Email inexistant) : Vérifie le statut 401 et le code d'erreur ACCOUNT_NOT_FOUND.
 * 3. Connexion refusée (Mot de passe incorrect) : Vérifie le statut 401 et le code d'erreur INVALID_PASSWORD.
 * 4. Déconnexion : Test en attente d'implémentation.
 * 5. Inscription réussie : Vérifie le statut 201 et le message de succès d'un nouveau compte.
 * 6. Inscription échouée (Email existant) : Vérifie le statut 409 (Conflict) en cas de doublon.
 */

// Importation des modules
import { randomUUID } from "node:crypto";

const API_URL = "http://localhost:8080";
const LOGIN_URL = `${API_URL}/auth/login`; 
const LOGOUT_URL = `${API_URL}/auth/logout`; 
const SIGNUP_URL = `${API_URL}/auth/signup`; 


// Administrateur Testeur 
const ADMIN_ACCOUNTS = {
        "email": "admin@taskly.com", 
        "password" : "admin_password_123"
    }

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
    email: ADMIN_ACCOUNTS.email,
    password: ADMIN_ACCOUNTS.password
};


describe("TASKLY - Vérification sur l'authentification | Compte avec des données correctes", () => {


    test("Le serveur doit répondre correctement", async () => {

        // --- ACT : Envoi de la requête de connexion administrateur ---
        const response = await fetch(`${LOGIN_URL}`, {
            method: "POST", 
            headers: {'Content-Type': 'application/json'}, 
            credentials: 'include',
            body: JSON.stringify({
                email: ADMIN_ACCOUNTS.email,
                password: ADMIN_ACCOUNTS.password
            })
        });

        /**
         * RECUPERATION DU CONTENU DE LA RESPONSE
         */

        const data = await response.json();
        const cookies = response.headers.getSetCookie();
        

        // --- ASSERT : Vérifications du statut, du message, des données utilisateur et de la sécurité du cookie ---
        expect(response.status).toBe(200);

        expect(data.message).toBe(
            "C'est mon serveur qui fonctionne." // Note : Aligné avec le message renvoyé par ton backend
        );

        expect(data.user.email).toBe(ADMIN_ACCOUNTS.email);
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

describe("TASKLY - Vérification de la deconnexion", () => {

    test("", async () => {
        // En attente d'implémentation du test logout
    })
})


describe("TASKLY - Vérification de l'authentification | Données erronées (Mot de passe Incorrecte ou Adresse Email incorrectes) ", () => {

    test("La connexion doit être refusée si le compte est inexistant", async () => {

        // --- ACT : Requête HTTP avec un email inexistant ---
        const response = await fetch(`${LOGIN_URL}`, {
            method: "POST", 
            headers: {'Content-Type': 'application/json'}, 
            credentials: 'include',
            body: JSON.stringify({
                email: TEST_ACCOUNTS.invalid_address_user.email,
                password: TEST_ACCOUNTS.invalid_address_user.password
            })
        });

        // Récupération de la réponse
        const data = await response.json();

        // --- ASSERT : Vérification du code 401 et de l'erreur spécifique ---
        expect(response.status).toBe(401);
        expect(data.success).toBe(false);
        expect(data.error.code).toBe("ACCOUNT_NOT_FOUND");
        expect(data.error.field).toBe("email");

    });

    test("La connexion doit être refusée si le mot de passe est incorrect", async () => {

        // --- ACT : Requête HTTP avec un email existant et un mauvais mot de passe ---
        const response = await fetch(`${LOGIN_URL}`, {
            method: "POST", 
            headers: {'Content-Type': 'application/json'}, 
            credentials: 'include',
            body: JSON.stringify({
                email: TEST_ACCOUNTS.invalid_pwd_user.email,
                password: TEST_ACCOUNTS.invalid_pwd_user.password
            })
        });

        // Récupération de la réponse
        const data = await response.json();

        // --- ASSERT : Vérification du code 401 et de l'erreur de mot de passe ---
        expect(response.status).toBe(401);
        expect(data.success).toBe(false);
        expect(data.error.code).toBe("INVALID_PASSWORD");
        expect(data.error.field).toBe("password");

    });

});



describe("TASKLY - Vérification de la creation d'un nouveau compte", () => {

    test("Un nouveau compte doit être créée en cas de succes", async () => {
        
        // --- ACT : Inscription d'un utilisateur généré aléatoirement ---
        const response = await fetch(`${SIGNUP_URL}`, {
            method: "POST", 
            headers: {'Content-Type': 'application/json'}, 
            credentials: 'include',
            body: JSON.stringify({
                firstname: signupUser.firstname, 
                lastname: signupUser.lastname,
                email: signupUser.email,
                password: signupUser.password
            })
        });

        // Recupération de la réponse
        const data = await response.json();

        // --- ASSERT : Validation du statut 201 et du message de création ---
        expect(response.status).toBe(201); 
        expect(data.message).toBe("Utilisateur créé avec succès")

    }); 

    test("Tentative d'inscription avec des données existantes", async () => {

        // --- ACT : Tentative d'inscription avec un email déjà existant (Admin) ---
        const response = await fetch(`${SIGNUP_URL}`, {
            method: "POST", 
            headers: {'Content-Type': 'application/json'}, 
            credentials: 'include',
            body: JSON.stringify({
                firstname: signupUser.firstname, 
                lastname: signupUser.lastname,
                email: EXISTING_USER.email,
                password: EXISTING_USER.password
            })
        });

        // Recupération de la réponse
        const data = await response.json();

        // --- ASSERT : Validation du conflit (409) et du message d'erreur ---
       expect(response.status).toBe(409);
       expect(data.message).toBe("Cet email est déjà utilisé.");

    }); 
   
});