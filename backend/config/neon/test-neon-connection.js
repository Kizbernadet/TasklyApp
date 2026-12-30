// ==============================================================================
// Rôle : Vérifier rapidement que la connexion vers la branche Neon configurée
//        dans `DATABASE_URL` est active et renvoie un code de sortie clair
//        (0 = succès, 1 = échec).
// Thématique : Recette technique & vérification de connexion Neon.
// Usage : DEV / TESTS — À lancer avant d'exécuter des migrations ou seeds sur Neon.
// ==============================================================================

import neonSequelize from "../config/database_neon.js";

async function testNeonConnection() {
  console.log("☁️ Test de connexion vers Neon...");

  try {
    // 1. Vérifie l'authentification et l'ouverture de la session SSL sur Neon.
    await neonSequelize.authenticate();

    // 2. Contrôle la base, le schéma et l'utilisateur SQL actifs côté Neon.
    const [[sessionInfo]] = await neonSequelize.query(
      `SELECT current_database() AS db_name, current_schema() AS schema_name, current_user AS db_user;`
    );

    console.log("✅ NEON OK : Connexion établie avec succès.");
    console.log(
      `📌 Contexte Neon : base="${sessionInfo.db_name}", schéma="${sessionInfo.schema_name}", utilisateur="${sessionInfo.db_user}"`
    );
    process.exitCode = 0;
  } catch (error) {
    // Affiche l'erreur détaillée (ex. `28P01` pour identifiants invalides ou URL expirée).
    console.error("❌ NEON KO : Échec de la connexion vers Neon.");
    console.error("🔎 Raison :", error.parent?.message || error.message);

    if (error.parent?.code) {
      console.error("🏷️ Code PostgreSQL :", error.parent.code);
    }

    process.exitCode = 1;
  } finally {
    // Ferme proprement le pool de connexions pour libérer le processus Node.js.
    await neonSequelize.close();
  }
}

testNeonConnection();