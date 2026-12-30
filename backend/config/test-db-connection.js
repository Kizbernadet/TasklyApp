// ==============================================================================
// Rôle : Vérifier en une commande si la connexion Sequelize à PostgreSQL est valide
//        et renvoyer un code de sortie explicite (0 = succès, 1 = échec).
// Thématique : Connexion base de données & diagnostic / recette technique.
// Usage : DEV / TESTS local (pgAdmin) et vérification de cible (DATABASE_URL / Neon).
// ==============================================================================

import sequelize from "../config/database.js";

async function testConnection() {
  // Détermine si une URL distante (ex. Neon) est renseignée ou si l'on utilise
  // les variables locales DB_* (PostgreSQL local / pgAdmin).
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL?.trim());
  const targetSummary = hasDatabaseUrl
    ? "DATABASE_URL (connexion distante / Neon)"
    : `${process.env.DB_HOST || "127.0.0.1"}:${process.env.DB_PORT || 5432} | base="${process.env.DB_NAME || "taskly"}" | user="${process.env.DB_USER || "postgres"}"`;

  console.log("🧪 Démarrage du test de connexion PostgreSQL...");
  console.log("🎯 Cible configurée :", targetSummary);

  try {
    // 1. Authentification et ouverture d'une connexion auprès de PostgreSQL.
    // Échoue par exemple avec le code `28P01` si l'identifiant ou le mot de passe est invalide.
    await sequelize.authenticate();

    // 2. Requête de contrôle pour confirmer la base, le schéma et le rôle SQL réellement actifs.
    const [[sessionInfo]] = await sequelize.query(
      `SELECT current_database() AS db_name, current_schema() AS schema_name, current_user AS db_user;`
    );

    console.log("✅ CONNEXION OK : La liaison backend <-> PostgreSQL est opérationnelle.");
    console.log(
      `📌 Contexte actif : base="${sessionInfo.db_name}", schéma="${sessionInfo.schema_name}", utilisateur="${sessionInfo.db_user}"`
    );

    // Code de sortie 0 pour indiquer un succès aux scripts ou chaînes de commandes.
    process.exitCode = 0;
  } catch (error) {
    // Centralise l'affichage de l'erreur pour distinguer rapidement un problème d'auth,
    // de réseau/port ou de configuration `.env`.
    console.error("❌ CONNEXION KO : La connexion à PostgreSQL a échoué.");
    console.error("🔎 Message d'erreur :", error.parent?.message || error.message);

    if (error.parent?.code) {
      console.error("🏷️ Code erreur PostgreSQL :", error.parent.code);
    }

    // Code de sortie non nul (1) pour signaler l'échec du test.
    process.exitCode = 1;
  } finally {
    // Ferme proprement le pool de connexions Sequelize afin de libérer le processus Node.
    await sequelize.close();
  }
}

testConnection();