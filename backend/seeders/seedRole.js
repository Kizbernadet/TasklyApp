import { Role } from "../models/index.js";

export async function seedRoles() {

    console.log("🌱 Création des rôles...");

    await Role.findOrCreate({
        where: {
            name: "admin"
        },
        defaults: {
            description: "Administrateur"
        }
    });

    await Role.findOrCreate({
        where: {
            name: "user"
        },
        defaults: {
            description: "Utilisateur"
        }
    });

    console.log("✅ Rôles initialisés.");
}