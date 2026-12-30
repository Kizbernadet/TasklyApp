
import { SERVER_ROUTES } from "./testConfig.js";


describe("TASKLY - Vérification du serveur", () => {

    test("Le serveur doit répondre correctement", async () => {
        // --- 1. ARRANGE : Construire l'URL depuis testConfig.js ---
        const url = SERVER_ROUTES.test;

        // --- 2. ACT : Appeler la route publique de santé ---
        const response = await fetch(url);

        expect(response.status).toBe(200);

        const data = await response.json();

        // --- 3. ASSERT : Vérifier la réponse publique attendue ---
        expect(data.message).toBe(
            "C'est mon serveur qui fonctionne."
        );

    });

});
