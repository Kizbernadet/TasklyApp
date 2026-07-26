// services/authService.js
const API_URL = "http://ton-api.com"; // Remplace par ton URL backend

export async function loginRequest(email, password) {
    const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
        throw new Error("Identifiants incorrects");
    }

    return await response.json(); // On attend le { token: "..." }
}