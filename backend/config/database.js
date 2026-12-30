// Importation de Sequelize et chargement des variables d'environnement depuis `.env`
import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

// Nettoyage de `DATABASE_URL` : si la variable est vide (`""`) ou absente (`undefined`),
// `databaseUrl` vaut `null` afin d'éviter l'erreur `Cannot read properties of null (reading 'replace')`
const databaseUrl = process.env.DATABASE_URL?.trim() || null;

// [À MODIFIER SI TU UTILISES POSTGRESQL LOCAL AVEC PGADMIN]
// DATABASE_URL doit être remplacée dans `.env` par une URL locale :
// postgres://<utilisateur_postgres>:<mot_de_passe>@localhost:5432/<nom_base>
// Exemple : postgres://postgres:mon_mot_de_passe@localhost:5432/taskly
// OU laissée vide (`DATABASE_URL=`) pour utiliser les variables locales `DB_*`.
// Ne copie jamais cette valeur dans Git : le fichier `.env` est déjà ignoré.
//
// Pour Neon, garde la valeur PostgreSQL complète fournie par Neon.
// Une URL invalide ou un ancien mot de passe provoquera exactement une erreur
// `password authentication failed` dans `sequelize.authenticate()`.

// Détection d'une connexion Neon ou exigeant explicitement SSL
const isNeon = Boolean(
    databaseUrl &&
    (databaseUrl.includes("neon.tech") || databaseUrl.includes("sslmode=require"))
);

// Configuration des options Sequelize :
// - Si `databaseUrl` est renseignée : connexion par URL (Neon en DEV/PROD).
//   Pour Neon, décommente ou garde le bloc `dialectOptions` avec SSL (`require: true`, `rejectUnauthorized: false`).
// - Si `databaseUrl` est vide : connexion PostgreSQL locale via `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` (pgAdmin).
const sequelize = databaseUrl
    ? new Sequelize(
          databaseUrl,
          {
              dialect: "postgres",

              // Désactive l'affichage des requêtes SQL dans le terminal
              logging: false,

              // Configuration globale des modèles Sequelize
              define: {
                  underscored: true, // Utilise snake_case dans PostgreSQL (ex: created_at)
                  timestamps: true   // Ajoute automatiquement created_at et updated_at
              },

              // [NEON / SSL] Bloc actif lorsque `isNeon` est vrai (ou à décommenter si besoin)
              // Pour une PostgreSQL locale/PgAdmin sans SSL, garde ce bloc désactivé.
              ...(isNeon
                  ? {
                        dialectOptions: {
                            ssl: {
                                require: true,
                                rejectUnauthorized: false
                            }
                        }
                    }
                  : {})

              // Exemple de bloc SSL commenté à réactiver manuellement si besoin :
              // dialectOptions: {
              //     ssl: {
              //         require: true,
              //         rejectUnauthorized: false
              //     }
              // }
          }
      )
    : new Sequelize(
          process.env.DB_NAME || "taskly",
          process.env.DB_USER || "postgres",
          process.env.DB_PASSWORD || "",
          {
              host: process.env.DB_HOST || "127.0.0.1",
              port: Number(process.env.DB_PORT) || 5432,
              dialect: "postgres",

              // Désactive l'affichage des requêtes SQL dans le terminal
              logging: false,

              // Configuration globale des modèles Sequelize
              define: {
                  underscored: true, // Utilise snake_case dans PostgreSQL (ex: created_at)
                  timestamps: true   // Ajoute automatiquement created_at et updated_at
              }

              // [PGADMIN / LOCAL] Pas de `dialectOptions.ssl` par défaut sur une instance locale
          }
      );

export default sequelize;