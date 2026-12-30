// Importation des outils de test (ex: describe, it/test, expect, beforeAll, afterAll selon ton runner : Jest / Vitest)
// et, si tu utilises supertest ou fetch, de ton client HTTP / application Express.

// Importation centralisée :
// les URLs, les identifiants et les couleurs proviennent du fichier testConfig.js.
// Ils sont alignés avec les comptes créés par config/reset_seed_db.js.
import {
    AUTH_ROUTES,
    CATEGORY_COLORS,
    CATEGORY_ROUTES,
    TEST_USER_CREDENTIALS,
    TEST_USER2_CREDENTIALS,
    generateTestCategory
} from "./testConfig.js";

const LOGIN_URL = AUTH_ROUTES.login;
const categoryRoutes = {
    testCategory: CATEGORY_ROUTES.test,
    createCategory: CATEGORY_ROUTES.create,
    updateCategory: CATEGORY_ROUTES.update,
    deleteCategory: CATEGORY_ROUTES.delete,
    getAllCategory: CATEGORY_ROUTES.getAll
};
 


describe("Tests d'intégration - Module Catégories (CategoryController)", () => {
    // Variables partagées dans le bloc `describe` (ex: cookie/agent authentifié, ID d'une catégorie créée)
    let authCookieOrAgent;
    let secondUserAuthCookie;
    let secondUserCategoryId;
    let createdCategory;

    // Les données de l'utilisateur
    const credentials = {
        email: TEST_USER_CREDENTIALS.email,
        password: TEST_USER_CREDENTIALS.password
    };

    const secondUserCredentials = {
        email: TEST_USER2_CREDENTIALS.email,
        password: TEST_USER2_CREDENTIALS.password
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

        // --- ARRANGE / DEUXIÈME UTILISATEUR ---
        // Le second compte permet de vérifier que PUT/DELETE refusent une catégorie
        // appartenant à un autre profil utilisateur.
        const secondUserLoginResponse = await fetch(`${LOGIN_URL}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(secondUserCredentials)
        });

        expect(secondUserLoginResponse.status).toBe(200);

        const secondUserCookies = secondUserLoginResponse.headers.getSetCookie();
        const secondUserRawTokenCookie = secondUserCookies.find((cookie) =>
            cookie.startsWith("token=")
        );

        expect(secondUserRawTokenCookie).toBeDefined();
        secondUserAuthCookie = secondUserRawTokenCookie.split(";")[0];

        // Récupère l'identifiant de la catégorie seedée pour le second utilisateur.
        const secondUserCategoriesResponse = await fetch(CATEGORY_ROUTES.getAll, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Cookie: secondUserAuthCookie
            },
            credentials: "include"
        });

        expect(secondUserCategoriesResponse.status).toBe(200);

        const secondUserCategories = await secondUserCategoriesResponse.json();
        const secondUserCategory = secondUserCategories.find((category) =>
            category.name === "Projets User 2"
        );

        expect(secondUserCategory).toBeDefined();
        secondUserCategoryId = secondUserCategory.id;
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
            expect(response.status).toBe(201);
            expect(data.id).toBeDefined();
            expect(data.id).not.toBeNull();
            expect(typeof data.id).toBe("number");
            expect(Number.isInteger(data.id)).toBe(true);
            expect(data.name).toBe(payload.name); 
            expect(data.color).toBe(payload.color); 
            expect(data.user_id).toBeDefined(); 

            // --- STOCKAGE ---
            // Conserver l'objet uniquement après validation réussie.
            // Évite qu'une réponse 500 soit réutilisée comme données de doublon.
            createdCategory = {
                id: data.id,
                name: data.name,
                color: data.color
            };
        });

        it("doit appliquer la couleur par défaut (#3b82f6) si aucune couleur n'est fournie (201)", async () => {
            // --- ARRANGE ---
            // Définir un payload contenant uniquement `name`
            const payload = { name: generateTestCategory().name };
            const categoryDefaultColor = CATEGORY_COLORS[1];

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


    // ==============================================================================
    // Rôle : Vérifier la récupération (`GET /categories/`) de la liste des
    //        catégories de l'utilisateur authentifié et contrôler le tri
    //        alphabétique croissant sur le champ `name` (`name ASC`).
    // Thématique : Tests d'intégration — Phase 1 (Module Catégories).
    // Usage : À ajouter dans `tests/integration/category.test.js` ; nécessite un
    //         utilisateur connecté avec un cookie de session valide.
    // ==============================================================================
    describe("TASKLY - Récupération des catégories (GET /categories/)", () => {

        test("Doit retourner 200 et un tableau trié par ordre alphabétique croissant (name ASC)", async () => {

            // --- 1. ARRANGE : Préparation de deux catégories au nom unique dont l'ordre
            // alphabétique est volontairement inversé à la création pour tester le tri ---
            const firstCategory = {
                ...generateTestCategory(),
                name: `zzz-test-category-${Date.now()}`
            };
            const secondCategory = {
                ...generateTestCategory(),
                name: `aaa-test-category-${Date.now()}`
            };

            // Création des deux catégories via l'API authentifiée.
            // Point d'adaptation : selon ton runner (Jest / Node / navigateur), le cookie
            // est transmis via `credentials: 'include'` ou via l'en-tête `Cookie` si
            // `fetch` tourne hors navigateur.
            const createFirstResponse = await fetch(`${CATEGORY_ROUTES.create}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Cookie: authCookieOrAgent
                },
                credentials: "include",
                body: JSON.stringify(firstCategory)
            });
            expect(createFirstResponse.status).toBe(201);

            const createSecondResponse = await fetch(`${CATEGORY_ROUTES.create}`, {
                method: "POST",
                headers: {
                   "Content-Type": "application/json",
                    Cookie: authCookieOrAgent
                },
                credentials: "include",
                body: JSON.stringify(secondCategory)
            });
            expect(createSecondResponse.status).toBe(201);

            // --- 2. ACT : Appel de la route GET /categories/ ---
            const response = await fetch(`${CATEGORY_ROUTES.getAll}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Cookie: authCookieOrAgent
                },
                credentials: "include"
            });

            const data = await response.json();

            // Point d'adaptation : adapte l'extraction selon la forme exacte renvoyée
            // par `CategoryController` (tableau direct `[]` ou objet `{ categories: [...] }` / `{ data: [...] }`).
            const categories = Array.isArray(data)
                ? data
                : data.categories ?? data.data ?? [];

            // --- 3. ASSERT : Statut 200, type tableau, présence des créations et tri name ASC ---
            expect(response.status).toBe(200);
            expect(Array.isArray(categories)).toBe(true);
            expect(categories.length).toBeGreaterThanOrEqual(2);

            const names = categories.map((category) => category.name);
            const expectedSortedNames = [...names].sort((a, b) =>
                a.localeCompare(b, "fr", { sensitivity: "base" })
            );

            expect(names).toEqual(expectedSortedNames);
        });

    });



    // --- 4. MODIFICATION DE CATÉGORIE (PUT /categories/:id) ---
    describe("PUT /categories/:id", () => {
        it("doit mettre à jour une catégorie existante appartenant à l'utilisateur (200)", async () => {
            // --- ARRANGE ---
            expect(createdCategory).toBeDefined();
            expect(createdCategory.id).toBeDefined();

            const payload = {
                name: `updated-${createdCategory.name}`,
                color: "#10B981"
            };
            const url = categoryRoutes.updateCategory.replace(":id", createdCategory.id);

            // --- ACT ---
            const response = await fetch(url, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Cookie: authCookieOrAgent
                },
                credentials: "include",
                body: JSON.stringify(payload)
            });
            const data = await response.json();

            // --- ASSERT ---
            expect(response.status).toBe(200);
            expect(data.message).toBe("Catégorie mise à jour avec succès.");
            expect(data.category.id).toBe(createdCategory.id);
            expect(data.category.name).toBe(payload.name);
            expect(data.category.color).toBe(payload.color);

            createdCategory.name = payload.name;
            createdCategory.color = payload.color;
        });

        it("doit retourner 404 si la catégorie n'existe pas", async () => {
            // --- ARRANGE ---
            const url = categoryRoutes.updateCategory.replace(":id", 999999);

            // --- ACT ---
            const response = await fetch(url, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Cookie: authCookieOrAgent
                },
                credentials: "include",
                body: JSON.stringify({ name: "Inexistante", color: "#64748B" })
            });
            const data = await response.json();

            // --- ASSERT ---
            expect(response.status).toBe(404);
            expect(data.message).toBe("Catégorie non trouvée.");
        });

        it("doit retourner 403 si la catégorie appartient à un autre utilisateur", async () => {
            // --- ARRANGE ---
            expect(secondUserCategoryId).toBeDefined();
            const url = categoryRoutes.updateCategory.replace(":id", secondUserCategoryId);

            // --- ACT ---
            const response = await fetch(url, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Cookie: authCookieOrAgent
                },
                credentials: "include",
                body: JSON.stringify({
                    name: "Modification interdite",
                    color: "#EF4444"
                })
            });
            const data = await response.json();

            // --- ASSERT ---
            expect(response.status).toBe(403);
            expect(data.message).toBe("Accès non autorisé.");
        });
    });

    // --- 5. SUPPRESSION DE CATÉGORIE (DELETE /categories/:id) ---
    describe("DELETE /categories/:id", () => {
        it("doit supprimer une catégorie existante appartenant à l'utilisateur (200)", async () => {
            // --- ARRANGE ---
            expect(createdCategory).toBeDefined();
            expect(createdCategory.id).toBeDefined();
            const url = categoryRoutes.deleteCategory.replace(":id", createdCategory.id);

            // --- ACT ---
            const response = await fetch(url, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Cookie: authCookieOrAgent
                },
                credentials: "include"
            });
            const data = await response.json();

            // --- ASSERT ---
            expect(response.status).toBe(200);
            expect(data.message).toBe("Catégorie supprimée avec succès.");
        });

        it("doit retourner 404 si la catégorie n'existe pas ou a déjà été supprimée", async () => {
            // --- ARRANGE ---
            const url = categoryRoutes.deleteCategory.replace(":id", createdCategory.id);

            // --- ACT ---
            const response = await fetch(url, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Cookie: authCookieOrAgent
                },
                credentials: "include"
            });
            const data = await response.json();

            // --- ASSERT ---
            expect(response.status).toBe(404);
            expect(data.message).toBe("Catégorie non trouvée.");
        });

        it("doit retourner 403 si la catégorie appartient à un autre utilisateur", async () => {
            // --- ARRANGE ---
            expect(secondUserCategoryId).toBeDefined();
            const url = categoryRoutes.deleteCategory.replace(":id", secondUserCategoryId);

            // --- ACT ---
            const response = await fetch(url, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Cookie: authCookieOrAgent
                },
                credentials: "include"
            });
            const data = await response.json();

            // --- ASSERT ---
            expect(response.status).toBe(403);
            expect(data.message).toBe("Accès non autorisé.");
        });
    });
});