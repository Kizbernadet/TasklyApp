// scripts/check-db.js
// Vérifie la connexion Sequelize vers la base cible et affiche les infos utiles de diagnostic.
import sequelize from "../config/database.js";

async function checkDatabase() {
    try {
        // Teste l'authentification et l'ouverture d'une connexion PostgreSQL
        await sequelize.authenticate();
        console.log("✅ Connexion PostgreSQL établie avec succès.");

        // Interroge PostgreSQL pour confirmer la base, le schéma et l'utilisateur courant
        const [[meta]] = await sequelize.query(
            `SELECT current_database() AS db, current_schema() AS schema, current_user AS pg_user;`
        );
        console.log("ℹ️ Contexte actif :", meta);

        // Liste les tables présentes dans le schéma public pour vérifier l'état des migrations
        const [tables] = await sequelize.query(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
            ORDER BY table_name;
        `);
        console.log(
            "📋 Tables présentes :",
            tables.map((t) => t.table_name)
        );
    } catch (error) {
        console.error("❌ Échec de la vérification de connexion :", error.message);
        process.exitCode = 1;
    } finally {
        // Ferme proprement le pool de connexions pour que le script se termine
        await sequelize.close();
    }
}

checkDatabase();