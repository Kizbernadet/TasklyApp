// Chargement des variables d'environnement
import "dotenv/config";

// Importation des modules
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

// Configuration de la base de données
import sequelize from "./config/database.js";

// Chargement des modèles et des associations Sequelize
import "./models/index.js";

// Importation des routes
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";

const app = express();
const PORT = process.env.PORT || 8080;


// =======================
// Middlewares
// =======================

// Autorisation des requêtes venant du frontend React/Vite
app.use(cors({
    origin: process.env.FRONTEND_URL, // Adresse du frontend
    credentials: true // Indispensable pour les cookies (JWT)
}));

// Permet de recevoir des données JSON
app.use(express.json());

// Permet de lire les cookies envoyés par le navigateur
app.use(cookieParser());


// =======================
// Routes
// =======================

app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/tasks", taskRoutes);
app.use("/categories", categoryRoutes);
app.use("/notes", noteRoutes);


// =======================
// Route de test
// =======================

app.get("/test", (req, res) => {
    res.status(200).json({
        message: "C'est mon serveur qui fonctionne."
    });
});


// =======================
// Démarrage du serveur
// =======================

const startServer = async () => {
    try {
        // [POINT DE CONTRÔLE DE CONNEXION]
        // Cette ligne doit réussir avant que Express ou la synchronisation ne démarre.
        // Si elle échoue avec `28P01`, corrige d'abord `.env` : Neon/pgAdmin/PostgreSQL
        // doivent utiliser exactement le même utilisateur, mot de passe, hôte, port et base.
        // Ne modifie pas encore les modèles tant que cette authentification échoue.
        await sequelize.authenticate();
        console.log("Connexion à PostgreSQL réussie.");

        // Synchronisation des modèles avec la base de données
        // En développement uniquement.
        await sequelize.sync({ alter: true });
        console.log("Base de données synchronisée.");

        // Démarrage du serveur Express
        app.listen(PORT, () => {
            console.log(`Serveur démarré sur le port ${PORT}`);
        });

    } catch (error) {
        console.error("Erreur lors du démarrage de l'application :");
        console.error(error);

        process.exit(1);
    }
};

startServer();