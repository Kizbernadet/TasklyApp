import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();


// Connexion à PostgreSQL (Neon)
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

        // Neon nécessite une connexion SSL sécurisée
        dialectOptions: {
            ssl: {
                require: true,
                rejectUnauthorized: false
            }
        }
    }
);


export default sequelize;