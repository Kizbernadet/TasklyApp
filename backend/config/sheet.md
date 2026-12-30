import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

// [À MODIFIER SI TU UTILISES POSTGRESQL LOCAL AVEC PGADMIN]
// DATABASE_URL doit être remplacée dans `.env` par une URL locale :
// postgres://<utilisateur_postgres>:<mot_de_passe>@localhost:5432/<nom_base>
// Exemple : postgres://postgres:mon_mot_de_passe@localhost:5432/taskly
// Ne copie jamais cette valeur dans Git : le fichier `.env` est déjà ignoré.
//
// Pour Neon, garde la valeur PostgreSQL complète fournie par Neon.
// Une URL invalide ou un ancien mot de passe provoquera exactement une erreur
// `password authentication failed` dans `sequelize.authenticate()`.
const sequelize = new Sequelize(
    process.env.DATABASE_URL,
    {
        dialect: "postgres",

        // Désactive l'affichage des requêtes SQL dans le terminal
        logging: false,

        // Configuration globale des modèles Sequelize
        define: {
            underscored: true, // Utilise snake_case dans PostgreSQL (ex: created_at)
            timestamps: true   // Ajoute automatiquement created_at et updated_at
        },

        // [À MODIFIER SI TU UTILISES POSTGRESQL LOCAL]
        // Ne supprime pas ce bloc si tu restes sur Neon : il sert à établir la connexion TLS.
        // Pour une PostgreSQL locale/PgAdmin, retire ce bloc `dialectOptions`, puis relance
        // `npm run db:migrate` et `npm run dev`.
        // Garder ce bloc pour une base locale peut néanmoins échouer selon la configuration SSL.
        dialectOptions: {
            ssl: {
                require: true,
                rejectUnauthorized: false
            }
        }
    }
);


export default sequelize;