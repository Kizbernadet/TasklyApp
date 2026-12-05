
describe("TASKLY - Vérification du serveur", () => {

    const API_URL = "http://localhost:8080";

    test("Le serveur doit répondre correctement", async () => {

        const response = await fetch(`${API_URL}/test`);

        expect(response.status).toBe(200);

        const data = await response.json();

        expect(data.message).toBe(
            "C'est mon serveur qui fonctionne."
        );

    });

});
