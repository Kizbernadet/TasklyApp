/**
 * TEST D'INTÉGRATION - AUTHENTIFICATION
 *
 * Objectif :
 * Vérifier le bon fonctionnement de l'endpoint POST /auth/login
 * en utilisant un compte administrateur de test.
 *
 * Préconditions :
 * - Le serveur TASKLY doit être démarré.
 * - Le compte administrateur doit exister dans la base PostgreSQL.
 * - Les identifiants de test doivent être correctement configurés.
 *
 * Vérifications :
 * - Le serveur retourne un statut HTTP 200.
 * - Le message de confirmation est conforme à la réponse attendue.
 * - L'adresse e-mail retournée correspond au compte utilisé.
 * - Le rôle retourné correspond au rôle administrateur.
 * - Le serveur transmet un cookie de session contenant le JWT.
 *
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
        

        // Test sur le status de la response 
        expect(response.status).toBe(200);

        expect(data.message).toBe(
            "Connexion réussie"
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


describe("TASKLY - Vérification de l'authentification | Données erronées", () => {

    test("La connexion doit être refusée si le compte est inexistant", async () => {

        // Requête HTTP avec un email inexistant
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

        // Vérifications
        expect(response.status).toBe(401);
        expect(data.success).toBe(false);
        expect(data.error.code).toBe("ACCOUNT_NOT_FOUND");
        expect(data.error.field).toBe("email");

    });

    test("La connexion doit être refusée si le mot de passe est incorrect", async () => {

        // Requête HTTP avec un email existant et un mauvais mot de passe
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

        // Vérifications
        expect(response.status).toBe(401);
        expect(data.success).toBe(false);
        expect(data.error.code).toBe("INVALID_PASSWORD");
        expect(data.error.field).toBe("password");

    });

});

describe("TASKLY - Vérification de la deconnexion", () => {

    test("", async () => {

    })
})


describe("TASKLY - Vérification de la  creation d'un nouveau compte", () => {

    test("Un nouveau compte doit être créée en cas de succes", async () => {
        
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

        // Vérifications
        expect(response.status).toBe(201); 
        expect(data.message).toBe("Utilisateur créé avec succès")

    }); 

    test("Tentative d'inscription avec des données existantes", async () => {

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

        // Vérifications
       expect(response.status).toBe(409);
       expect(data.message).toBe("Cet email est déjà utilisé.");

    }); 

    // test("", async () => {

    //     const response = await fetch(`${SIGNUP_URL}`, {
    //         method: "POST", 
    //         headers: {'Content-Type': 'application/json'}, 
    //         credentials: 'include',
    //         body: JSON.stringify({
    //             firstname: signupUser.firstname, 
    //             lastname: signupUser.lastname,
    //             email: signupUser.email,
    //             password: signupUser.password
    //         })
    //     });

    //     // Recupération de la réponse
    //     const data = await response.json();

    //     // Vérifications
    //    expect(response.status).toBe(500);
    //    expect(data.message).toBe("Erreur lors de l'inscription. Rien n'a été enregistré.");

    // })
   
})