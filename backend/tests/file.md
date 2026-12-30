Config 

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


Package-json
{
  "name": "backend",
  "version": "1.0.0",
  "description": "",
  "main": "app.js",
  "scripts": {
    "start": "node app.js",
    "dev": "nodemon app.js",
    "test": "node --experimental-vm-modules ./node_modules/jest/bin/jest.js",
    "test:integration": "node --experimental-vm-modules ./node_modules/jest/bin/jest.js --runInBand ./tests/integration",
    "seed": "node ./seeders/index.js"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "module",
  "dependencies": {
    "axios": "^1.21.1",
    "bcrypt": "^6.0.0",
    "cookie-parser": "^1.4.7",
    "cors": "^2.8.6",
    "dotenv": "^17.3.1",
    "express": "^5.2.1",
    "jsonwebtoken": "^9.0.3",
    "pg": "^8.20.0",
    "pg-hstore": "^2.3.4",
    "sequelize": "^6.37.8"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "nodemon": "^3.1.11"
  }
}

