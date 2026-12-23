// Importation des outils de test (ex: describe, it/test, expect, beforeAll, afterAll selon ton runner : Jest / Vitest)
// et, si tu utilises supertest ou fetch, de ton client HTTP / application Express.

// Importation des modules
import 'dotenv/config'; // Charge automatiquement le fichier .env à la racine
import { randomUUID } from "node:crypto";


const baseUrl = process.env.API_URL || `http://localhost:${process.env.PORT || 8080}`;

const LOGIN_URL = `${baseUrl}/auth/login`; 

const categoryRoutes = {
    testCategory:  `${baseUrl}/categories/test`, 
    createCategory:  `${baseUrl}/categories/`, 
    updateCategory:  `${baseUrl}/categories/:id`, 
    deleteCategory:  `${baseUrl}/categories/:id`, 
    getAllCategory:  `${baseUrl}/categories/`, 
}

const CATEGORIES_COLORS = ['#FFFFFF', '#2563EB', '#10B981', '#EF4444', '#F59E0B', '#8B5CF6', '#64748B']


// Administrateur testeur (utilisé comme repli si TEST_ADMIN_* n'est pas défini dans .env)
const ADMIN_ACCOUNTS = {
    email: "admin@taskly.com",
    password: "admin_password_123"
};

const TEST_USER_ACCOUNT = {
    email: "test@taskly.com", 
    password: "$2b$10$b2Ev8PCJB0ZA4KkjpQSbX.2VR/Jq3.8hB.kZDCHsvnsisipBZDzym"
}

// Récupère les variables d'environnement si présentes, sinon utilise ADMIN_ACCOUNTS
const adminCredentials = {
    email: process.env.TEST_ADMIN_EMAIL || ADMIN_ACCOUNTS.email,
    password: process.env.TEST_ADMIN_PASSWORD || ADMIN_ACCOUNTS.password
};

const testUserCredentials = {
    email: process.env.TEST_ADMIN_EMAIL || ADMIN_ACCOUNTS.email,
    password: process.env.TEST_ADMIN_PASSWORD || ADMIN_ACCOUNTS.password
}

// Fonction pour générer des données aléatoires pour créer des catégories 
const generateTestCategory = () => {
    const id = randomUUID();
    const randomIndex = Math.floor(Math.random() * CATEGORIES_COLORS.length);

    return {
        name: `test-category-${id}`,
        color: CATEGORIES_COLORS[randomIndex],
    };
};
 


describe("Tests d'intégration - Module Catégories (CategoryController)", () => {
    // Variables partagées dans le bloc `describe` (ex: cookie/agent authentifié, ID d'une catégorie créée)
    let authCookieOrAgent;
    let createdCategory;

    // Les données de l'utilisateur
    const credentials = {
        email: adminCredentials.email, 
        password: adminCredentials.password, 
    };

    // --- PRÉPARATION GLOBALE DE LA SUITE ---
    // Rappel : toutes les routes `/categories` sont protégées par `authMiddleware`.
    // Ce hook sert à ouvrir la session de l'utilisateur testeur avant de lancer les tests.
    beforeAll(async () => {
        // ARRANGE : Préparer les identifiants d'un compte existant en base de test
        // ACT : Appeler la route de connexion (ex: POST /auth/login)
        // ASSERT / STOCKAGE : Conserver le cookie ou l'agent authentifié pour les requêtes suivantes

        const response = await fetch(`${LOGIN_URL}`, {
            method: "POST", 
            headers: {'Content-Type': 'application/json'}, 
            credentials: 'include', 
            body: JSON.stringify(credentials)
        });
        
        const data = await response.json(); 
        const cookies = response.headers.getSetCookie(); 

        expect(response.status).toBe(200);
        expect(data.message).toBe(
            "connexion reussie"
        );

        const rawTokenCookie = cookies.find((cookie) => cookie.startsWith("token="));
        expect(rawTokenCookie).toBeDefined();
        authCookieOrAgent = rawTokenCookie.split(";")[0];

        // Verifier si la variable n'est pas undefined 
        expect(authCookieOrAgent).toBeDefined();
    });



    // --- 1. ROUTE DE SANTÉ (GET /categories/test) ---
    describe("GET /categories/test", () => {
        it("doit retourner 200 si l'utilisateur est authentifié", async () => {
            // --- ARRANGE ---
            // Préparer la requête authentifiée vers `/categories/test`
            const url = categoryRoutes.testCategory
            const requestOptions = {
                method: "GET", 
                headers: {
                    "Content-Type": "application/json", 
                    Cookie: authCookieOrAgent, 
                }, 
                credentials: "include", 
            }; 

            // --- ACT ---
            // Envoyer la requête GET
            const response = await fetch(url, requestOptions); 
            const data = await response.json()
             

            // --- ASSERT ---
            // Vérifier le statut 200 et le message retourné
            expect(response.status).toBe(200);
            expect(data.message).toBe("connexion reussie | la route fonctionne");
        });

        it("doit retourner 401 si l'utilisateur n'est pas authentifié", async () => {
            // --- ARRANGE ---
            // Préparer une requête SANS cookie ni session active vers `/categories/test`
            const url = categoryRoutes.testCategory
            const requestOptions = {
                method: "GET", 
                headers: {
                    "Content-Type": "application/json", 
                }, 
                credentials: "include", 
            }; 


            // --- ACT ---
            // Envoyer la requête GET non authentifiée
            const response = await fetch(url, requestOptions); 

            // --- ASSERT ---
            // Vérifier que le middleware bloque avec le statut 401
            expect(response.status).toBe(401);

        });
    });

    // --- 2. CRÉATION DE CATÉGORIE (POST /categories/) ---
    describe("POST /categories/", () => {
        it("doit créer une catégorie avec nom et couleur personnalisée (201)", async () => {
            // --- ARRANGE ---
            // Définir un payload valide avec `name` et `color`
            const payload = generateTestCategory();

            // --- ACT ---
            // Envoyer POST /categories/ avec authentification
            const url = categoryRoutes.createCategory; 
            const requestOptions = {
                method: "POST", 
                headers: {
                    "Content-Type": "application/json", 
                    Cookie: authCookieOrAgent, 
                }, 
                credentials: "include", 
                body: JSON.stringify(payload), 
            }

            const response = await fetch(url, requestOptions); 
            const data = await response.json(); 


            // Ajout des données de la nouvelle categorie pour effectuer les tests suivants
            createdCategory = {
                name: data.name, 
                color: data.color
            }; 

            // --- ASSERT ---
            // Vérifier statut 201, la présence d'un `id`, `name`, `color`
            // (Optionnel) Garder l'ID créé pour les tests suivants (GET, PUT, DELETE)
            expect(response.status).toBe(201);
            expect(data.id).toBeDefined();
            expect(data.id).not.toBeNull();
            expect(typeof data.id).toBe("number");
            expect(Number.isInteger(data.id)).toBe(true);
            expect(data.name).toBe(payload.name); 
            expect(data.color).toBe(payload.color); 
            expect(data.user_id).toBeDefined(); 
        });

        it("doit appliquer la couleur par défaut (#3b82f6) si aucune couleur n'est fournie (201)", async () => {
            // --- ARRANGE ---
            // Définir un payload contenant uniquement `name`
            const payload = { name: generateTestCategory().name };
            const categoryDefaultColor = CATEGORIES_COLORS[1]; 

            // --- ACT ---
            // Envoyer POST /categories/ avec authentification
            const url = categoryRoutes.createCategory; 
            const requestOptions = {
                method: "POST", 
                headers: {
                    "Content-Type": "application/json", 
                    Cookie: authCookieOrAgent, 
                }, 
                credentials: "include", 
                body: JSON.stringify(payload), 
            }

            const response = await fetch(url, requestOptions); 
            const data = await response.json(); 

            // --- ASSERT ---
            // Vérifier statut 201 et la couleur par défaut `#2563EB`
            expect(response.status).toBe(201);
            expect(data.id).toBeDefined();
            expect(data.id).not.toBeNull();
            expect(typeof data.id).toBe("number");
            expect(Number.isInteger(data.id)).toBe(true);
            expect(data.name).toBe(payload.name); 
            expect(data.color).toBe(categoryDefaultColor); 
            expect(data.user_id).toBeDefined(); 
        });

        it("doit rejeter la création d'une catégorie en doublon pour le même utilisateur (400)", async () => {
            // --- ARRANGE ---
            // Réutiliser un nom de catégorie déjà existant pour cet utilisateur
            const payload = {name: createdCategory.name, color: generateTestCategory().color}; 

            // --- ACT ---
            // Envoyer POST /categories/ avec ce nom en doublon
            const url = categoryRoutes.createCategory; 
            const requestOptions = {
                method: "POST", 
                headers: {
                    "Content-Type": "application/json", 
                    Cookie: authCookieOrAgent, 
                }, 
                credentials: "include", 
                body: JSON.stringify(payload), 
            }

            const response = await fetch(url, requestOptions); 
            const data = await response.json(); 

            // --- ASSERT ---
            // Vérifier statut 400 et le message/statut de doublon attendu
            expect(response.status).toBe(400);
            expect(data.message).toBe("Tu as déjà créé une catégorie avec ce nom-là !"); 
            expect(data.status).toBe("duplicate");
        });
    });

    // --- 3. RÉCUPÉRATION DES CATÉGORIES (GET /categories/) ---
    describe("GET /categories/", () => {
        it("doit retourner la liste des catégories de l'utilisateur triée par nom croissant (200)", async () => {
            // --- ARRANGE ---
            // S'assurer que la session est active (et qu'au moins des catégories existent)

            // --- ACT ---
            // Envoyer GET /categories/ avec authentification
            const url = categoryRoutes.getAllCategory; 
            const requestOptions = {
                method: "GET", 
                headers: {
                    "Content-Type": "application/json", 
                    Cookie: authCookieOrAgent, 
                }, 
                credentials: "include",  
            }

            const response = await fetch(url, requestOptions); 
            const data = await response.json(); 

        

            // --- ASSERT ---
            // Vérifier statut 200, que la réponse est un tableau, et l'ordre alphabétique (`name ASC`)
        });
    });

    // --- 4. MODIFICATION DE CATÉGORIE (PUT /categories/:id) ---
    // describe("PUT /categories/:id", () => {
    //     it("doit mettre à jour une catégorie existante appartenant à l'utilisateur (200)", async () => {
    //         // --- ARRANGE ---
    //         // Cibler un `id` de catégorie valide et préparer les nouvelles données (`name` et/ou `color`)

    //         // --- ACT ---
    //         // Envoyer PUT /categories/:id avec authentification

    //         // --- ASSERT ---
    //         // Vérifier statut 200 et les valeurs mises à jour dans la réponse
    //     });

    //     it("doit retourner 404 si la catégorie n'existe pas", async () => {
    //         // --- ARRANGE ---
    //         // Utiliser un `id` inexistant (ex: 999999) et un payload de mise à jour

    //         // --- ACT ---
    //         // Envoyer PUT /categories/:id avec authentification

    //         // --- ASSERT ---
    //         // Vérifier statut 404 et le message d'erreur approprié
    //     });

    //     it("doit retourner 403 si la catégorie appartient à un autre utilisateur", async () => {
    //         // --- ARRANGE ---
    //         // Disposer d'un `id` de catégorie appartenant à un autre utilisateur (ou simuler l'accès interdit)

    //         // --- ACT ---
    //         // Envoyer PUT /categories/:id avec la session de l'utilisateur courant

    //         // --- ASSERT ---
    //         // Vérifier statut 403 ("Accès non autorisé.")
    //     });
    // });

    // --- 5. SUPPRESSION DE CATÉGORIE (DELETE /categories/:id) ---
    // describe("DELETE /categories/:id", () => {
    //     it("doit supprimer une catégorie existante appartenant à l'utilisateur (200)", async () => {
    //         // --- ARRANGE ---
    //         // Cibler un `id` de catégorie valide appartenant à l'utilisateur courant

    //         // --- ACT ---
    //         // Envoyer DELETE /categories/:id avec authentification

    //         // --- ASSERT ---
    //         // Vérifier statut 200 et le message de confirmation de suppression
    //     });

    //     it("doit retourner 404 si la catégorie n'existe pas ou a déjà été supprimée", async () => {
    //         // --- ARRANGE ---
    //         // Utiliser un `id` inexistant ou déjà supprimé au test précédent

    //         // --- ACT ---
    //         // Envoyer DELETE /categories/:id avec authentification

    //         // --- ASSERT ---
    //         // Vérifier statut 404
    //     });

    //     it("doit retourner 403 si la catégorie appartient à un autre utilisateur", async () => {
    //         // --- ARRANGE ---
    //         // Cibler un `id` de catégorie appartenant à un autre utilisateur

    //         // --- ACT ---
    //         // Envoyer DELETE /categories/:id avec la session de l'utilisateur courant

    //         // --- ASSERT ---
    //         // Vérifier statut 403 ("Accès non autorisé.")
    //     });
    // });
});