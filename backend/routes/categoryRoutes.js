// Importation d'Express pour créer un routeur modulaire dédié aux catégories
import express from 'express';

// Importation des fonctions du contrôleur gérant les opérations CRUD sur les catégories :
// - createCategory : crée une catégorie liée à l'utilisateur connecté (POST /)
// - getAllCategories : récupère les catégories de l'utilisateur connecté (GET /)
// - deleteCategory : supprime une catégorie précise par son ID (DELETE /:id)
// - updateCategory : modifie une catégorie précise par son ID (PUT /:id)
import {
    createCategory,
    getAllCategories,
    deleteCategory,
    updateCategory
} from '../controllers/categoryController.js';

// Importation du middleware d'authentification qui contrôle la session/cookie
// et ajoute les informations du compte authentifié dans `req.user`
import authMiddleware from '../middlewares/authMiddleware.js';

// Création d'une instance de routeur Express
const router = express.Router();

// --- 1. SÉCURISATION GLOBALE DU ROUTEUR ---
// Toutes les routes définies après cette ligne exigent une authentification valide.
// Sans session valide, `authMiddleware` bloque la requête et renvoie un statut 401.
router.use(authMiddleware);

// --- 2. ROUTE DE SANTÉ / DIAGNOSTIC ---
// Placée en amont des routes paramétrées (`/:id`) : ainsi, une éventuelle route `GET /:id`
// ajoutée plus tard ne risque pas d'interpréter le segment `"test"` comme un identifiant de catégorie.
// Requête attendue : GET /categories/test (avec cookie de session valide)
// Réponse attendue : 200 OK avec le message de confirmation
router.get('/test', (req, res) => {
    res.status(200).json({
        message: "connexion reussie | la route fonctionne"
    });
});

// --- 3. ROUTES COLLECTION (SANS IDENTIFIANT DANS L'URL) ---

// Création d'une nouvelle catégorie pour l'utilisateur connecté
// Requête attendue : POST /categories/ avec { name, color? } dans `req.body`
// Réponse attendue : 201 Created, 400 (doublon), 404 (profil introuvable) ou 500
router.post('/', createCategory);

// Récupération de la liste des catégories de l'utilisateur connecté (triées par nom croissant)
// Requête attendue : GET /categories/
// Réponse attendue : 200 OK avec le tableau de catégories, 404 ou 500
router.get('/', getAllCategories);

// --- 4. ROUTES RESSOURCE CIBLÉE (AVEC IDENTIFIANT `:id`) ---

// Modification d'une catégorie existante identifiée par `:id`
// Requête attendue : PUT /categories/:id avec { name?, color? } dans `req.body`
// Réponse attendue : 200 OK, 400 (doublon), 403 (non autorisé), 404 (introuvable) ou 500
router.put('/:id', updateCategory);

// Suppression d'une catégorie existante identifiée par `:id`
// Requête attendue : DELETE /categories/:id
// Réponse attendue : 200 OK, 403 (non autorisé), 404 (introuvable) ou 500
router.delete('/:id', deleteCategory);

// Exportation du routeur pour l'intégrer dans l'application Express principale
export default router;