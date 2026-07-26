// Importation des modules 
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import sequelize from "./config/database.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";


// Configuration
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;


// Middlewares

// Autorisation des requêtes venant du frontend React/Vite
app.use(cors({
    origin: "http://localhost:5173", // L'adresse exacte de ton projet Vite
    credentials: true                // INDISPENSABLE pour accepter les cookies (JWT)
}));

// Permet de recevoir des données JSON dans les requêtes
app.use(express.json());

// Permet de lire les cookies envoyés par le navigateur
app.use(cookieParser());


// Routing

app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/tasks", taskRoutes);
app.use("/categories", categoryRoutes);
app.use("/notes", noteRoutes);


// Route de test du serveur

app.get("/test", (req, res) => { 
    res.status(200).json({
        message: "C'est mon serveur qui fonctionne"
    });
});


// Lancement du serveur

const startServer = async () => {

    try {

        // Vérification de la connexion avec PostgreSQL (Neon)
        await sequelize.authenticate();

        console.log("Connexion à PostgreSQL réussie ✅");


        // Démarrage du serveur Express
        app.listen(PORT, () => {
            console.log(`Mon serveur tourne sur le port ${PORT}`);
        });


    } catch (error) {

        console.error(
            "Erreur de connexion à PostgreSQL ❌ :",
            error.message
        );

        process.exit(1);
    }
};


startServer();