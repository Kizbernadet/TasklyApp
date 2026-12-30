// Importation des modèles Sequelize nécessaires depuis l'index central des modèles.
// On a besoin de `Category` pour manipuler la table des catégories
// et de `User` pour faire le lien entre le compte connecté (`accountId`) et le profil métier (`user.id`).
import { Category, User } from '../models/index.js';




/**
 * Crée une nouvelle catégorie rattachée au profil de l'utilisateur connecté.
 * Route attendue : POST /categories/
 */
export const createCategory = async (req, res) => {
    try {
        // 1. Extraction des données envoyées dans le corps de la requête (JSON)
        const { name, color } = req.body;

        // 2. Récupération de l'identifiant du compte injecté par le middleware d'authentification (`authMiddleware`)
        const accountId = req.user.accountId;

        // 3. Recherche du profil `User` correspondant à ce compte authentifié (`Account`)
        const user = await User.findOne({ where: { account_id: accountId } });

        // Si aucun profil `User` n'est lié à ce compte, on stoppe avec une erreur 404
        if (!user) {
            return res.status(404).json({ message: "Profil utilisateur non trouvé." });
        }

        // Vérification explicite du doublon avant l'insertion.
        // Elle garantit une réponse 400 même si la contrainte PostgreSQL ou
        // la traduction Sequelize ne remonte pas correctement une violation unique.
        const existingCategory = await Category.findOne({
            where: {
                name,
                user_id: user.id
            }
        });

        if (existingCategory) {
            return res.status(400).json({
                status: "duplicate",
                message: "Tu as déjà créé une catégorie avec ce nom-là !"
            });
        }

        // 4. Création de la catégorie en base de données via Sequelize
        // - `color` prend la valeur fournie ou, à défaut, le bleu `#2563EB`
        // - `user_id` force l'appartenance de la catégorie à l'utilisateur connecté (sécurité)
        const newCategory = await Category.create({
            name,
            color: color || '#2563EB',
            user_id: user.id
        });

        // 5. Réponse 201 (Created) avec l'objet catégorie nouvellement créé
        return res.status(201).json(newCategory);
    } catch (error) {
        // Gestion spécifique de la violation de contrainte d'unicité (ex: deux catégories du même nom pour le même user)
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({
                status: "duplicate",
                message: "Tu as déjà créé une catégorie avec ce nom-là !"
            });
        }

        // Journalisation de l'erreur inattendue côté serveur puis renvoi d'une erreur 500 générique
        console.error(error);
        return res.status(500).json({ message: "Erreur lors de la création de la catégorie." });
    }
};

/**
 * Récupère toutes les catégories appartenant à l'utilisateur connecté, triées par nom croissant.
 * Route attendue : GET /categories/
 */
export const getAllCategories = async (req, res) => {
    try {
        // 1. Identification du compte via le middleware d'authentification
        const accountId = req.user.accountId;

        // 2. Récupération du profil `User` associé
        const user = await User.findOne({ where: { account_id: accountId } });

        if (!user) {
            return res.status(404).json({ message: "Profil utilisateur non trouvé." });
        }

        // 3. Récupération filtrée uniquement sur `user.id` pour garantir l'isolation des données
        // Le tri `[['name', 'ASC']]` ordonne les catégories par ordre alphabétique croissant
        const categories = await Category.findAll({
            where: { user_id: user.id },
            order: [['name', 'ASC']]
        });

        // 4. Renvoi de la liste (statut 200 implicite avec `res.json`)
        return res.json(categories);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Erreur lors de la récupération." });
    }
};

/**
 * Met à jour une catégorie existante appartenant à l'utilisateur connecté.
 * Route attendue : PUT /categories/:id
 */
export const updateCategory = async (req, res) => {
    try {
        // --- ÉTAPE 1 : VÉRIFICATION DE L'UTILISATEUR ---
        // On récupère l'ID du compte depuis `req.user` (rempli par `authMiddleware`)
        const accountId = req.user.accountId;

        // On retrouve le profil `User` lié à cet ID de compte
        const user = await User.findOne({ where: { account_id: accountId } });

        // Si le profil utilisateur n'existe pas, on renvoie une 404
        if (!user) {
            return res.status(404).json({ message: "Profil utilisateur non trouvé." });
        }

        // --- ÉTAPE 2 : VÉRIFICATION DE L'EXISTENCE ET DE L'APPARTENANCE ---
        // On récupère l'identifiant de la catégorie dans les paramètres d'URL (`/categories/:id`)
        const { id } = req.params;

        // On recherche la catégorie par sa clé primaire (`id`)
        const category = await Category.findByPk(id);

        // Cas A : La catégorie n'existe tout simplement pas en base -> 404 Not Found
        if (!category) {
            return res.status(404).json({ message: "Catégorie non trouvée." });
        }

        // Cas B : La catégorie existe, mais appartient à un autre utilisateur -> 403 Forbidden
        // Cette vérification distincte permet de ne pas confondre ressource absente (404) et accès interdit (403)
        if (category.user_id !== user.id) {
            return res.status(403).json({ message: "Accès non autorisé." });
        }

        // --- ÉTAPE 3 : MISE À JOUR DES CHAMPS AUTORISÉS ---
        // On récupère uniquement les champs modifiables (`name`, `color`) depuis le body
        const { name, color } = req.body;

        // Si un champ est fourni (`!== undefined`), on applique la nouvelle valeur ;
        // sinon, on conserve l'ancienne valeur déjà enregistrée en base.
        await category.update({
            name: name !== undefined ? name : category.name,
            color: color !== undefined ? color : category.color
        });

        // --- ÉTAPE 4 : RÉPONSE DE SUCCÈS (200 OK) ---
        return res.status(200).json({
            message: "Catégorie mise à jour avec succès.",
            category
        });
    } catch (error) {
        // Si la mise à jour provoque un doublon de nom pour le même utilisateur
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({
                status: "duplicate",
                message: "Tu as déjà créé une catégorie avec ce nom-là !"
            });
        }

        // Toute autre erreur inattendue retourne un statut 500 Server Error
        console.error(error);
        return res.status(500).json({ message: "Erreur lors de la modification de la catégorie." });
    }
};

/**
 * Supprime une catégorie existante appartenant à l'utilisateur connecté.
 * Route attendue : DELETE /categories/:id
 */
export const deleteCategory = async (req, res) => {
    try {
        // --- ÉTAPE 1 : VÉRIFICATION DE L'UTILISATEUR ---
        const accountId = req.user.accountId;

        // Recherche du profil `User` relié au compte authentifié
        const user = await User.findOne({ where: { account_id: accountId } });

        if (!user) {
            return res.status(404).json({ message: "Profil utilisateur non trouvé." });
        }

        // --- ÉTAPE 2 : VÉRIFICATION DE L'EXISTENCE ET DE L'APPARTENANCE ---
        const { id } = req.params;

        // Recherche de la catégorie cible par son ID
        const category = await Category.findByPk(id);

        // Si aucune catégorie ne correspond à cet ID -> 404 Not Found
        if (!category) {
            return res.status(404).json({ message: "Catégorie non trouvée." });
        }

        // Si la catégorie appartient à un autre utilisateur -> 403 Forbidden
        if (category.user_id !== user.id) {
            return res.status(403).json({ message: "Accès non autorisé." });
        }

        // --- ÉTAPE 3 : SUPPRESSION EN BASE DE DONNÉES ---
        // Supprime l'enregistrement correspondant à la catégorie vérifiée
        await category.destroy();

        // --- ÉTAPE 4 : RÉPONSE DE SUCCÈS (200 OK) ---
        return res.status(200).json({ message: "Catégorie supprimée avec succès." });
    } catch (error) {
        // En cas de panne ou d'erreur inattendue côté serveur -> 500 Server Error
        console.error(error);
        return res.status(500).json({ message: "Erreur lors de la suppression de la catégorie." });
    }
};