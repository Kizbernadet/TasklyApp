// ==============================================================================
// Rôle : Fournir à Sequelize CLI (`db:migrate`, `db:migrate:status`, etc.)
//        une configuration ciblant explicitement la base Neon via `DATABASE_URL`.
// Thématique : Migrations & gestion de schéma sur Neon.
// Usage : Utilisé via `--config config/config_neon.js` lors des commandes CLI
//         destinées à la branche Neon ciblée.
// ==============================================================================

import dotenv from "dotenv";

// Charge les variables d'environnement depuis le fichier `.env` local.
dotenv.config();

const neonDatabaseUrl = process.env.DATABASE_URL?.trim() || "";

if (!neonDatabaseUrl) {
  throw new Error(
    "DATABASE_URL est vide ou absente : impossible de charger `config/config_neon.js` sans URL Neon."
  );
}

const neonCliConfig = {
  url: neonDatabaseUrl,
  dialect: "postgres",
  logging: false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  }
};

export default {
  development: neonCliConfig,
  test: neonCliConfig,
  production: neonCliConfig
};