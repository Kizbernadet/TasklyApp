// ==============================================================================
// Rôle : Instancier et exporter une connexion Sequelize dédiée exclusivement
//        à une base PostgreSQL hébergée sur Neon (via `DATABASE_URL` + SSL).
// Thématique : Connexion base de données distante (Neon).
// Usage : Importé par les scripts ou tests ciblant explicitement Neon, sans
//         modifier la configuration locale (`config/database.js`).
// ==============================================================================

import { Sequelize } from "sequelize";
import dotenv from "dotenv";

// Charge les variables d'environnement depuis le fichier `.env` local.
dotenv.config();

// Récupère et nettoie l'URL de connexion Neon (`DATABASE_URL`).
const neonDatabaseUrl = process.env.DATABASE_URL?.trim() || "";

if (!neonDatabaseUrl) {
  // Bloque explicitement si aucune URL Neon n'est fournie afin d'éviter
  // de cibler silencieusement une autre base.
  throw new Error(
    "DATABASE_URL est vide ou absente : renseigne l'URL de ta branche Neon dans `.env`."
  );
}

// Instancie Sequelize avec le chiffrement SSL requis par Neon.
const neonSequelize = new Sequelize(neonDatabaseUrl, {
  dialect: "postgres",
  logging: false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  }
});

export default neonSequelize;