// Importation des modules
import { randomUUID } from "node:crypto";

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

    test("", async () => {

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
       expect(response.status).toBe(409);
       expect(data.message).toBe("Cet email est déjà utilisé.");

    }); 

    test("", async () => {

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
       expect(response.status).toBe(500);
       expect(data.message).toBe("Erreur lors de l'inscription. Rien n'a été enregistré.");

    })
   
})