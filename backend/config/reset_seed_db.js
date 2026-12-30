// config/reset-and-seed.js
// Remet la base locale dans un état initial cohérent avec 3 comptes (1 admin + 2 users)
// et des données de référence pour faciliter les tests d'intégration.
import bcrypt from "bcryptjs";
import sequelize from "./database.js";
import Account from "../models/account.js";
import Role from "../models/role.js";
import User from "../models/user.js";
import Category from "../models/category.js";
import Note from "../models/note.js";
import Task from "../models/task.js";

async function resetAndSeed() {
    const transaction = await sequelize.transaction();

    try {
        // 1. Vide les tables métier et remet les séquences d'ID à 1,
        // sans toucher à `SequelizeMeta` (l'historique des migrations reste intact).
        await sequelize.query(
            `TRUNCATE TABLE tasks, notes, categories, password_reset_tokens, users, accounts, roles RESTART IDENTITY CASCADE;`,
            { transaction }
        );

        // 2. Recrée les rôles, puis récupère leurs identifiants réels
        const adminRole = await Role.create(
            { name: "admin", description: "Administrateur" },
            { transaction }
        );
        const userRole = await Role.create(
            { name: "user", description: "Utilisateur" },
            { transaction }
        );

        // 3. Récupère les identifiants depuis `.env` (avec valeurs de repli en DEV)
        // Compte 1 : Administrateur
        const adminEmail = process.env.ADMIN_EMAIL || "admin@taskly.com";
        const adminPlainPwd = process.env.ADMIN_PWD || "admin_password_123";

        // Compte 2 : Utilisateur de test principal
        const user1Email = process.env.TEST_USER_EMAIL || "test@taskly.com";
        const user1PlainPwd = process.env.TEST_USER_PWD || "test_password_123";

        // Compte 3 : Second utilisateur standard (utile pour tester `403` / non-autorisé entre users)
        const user2Email = process.env.TEST_USER2_EMAIL || "user2@taskly.com";
        const user2PlainPwd = process.env.TEST_USER2_PWD || "user2_password_123";

        // Hashage sécurisé des mots de passe avant insertion
        const [adminPasswordHash, user1PasswordHash, user2PasswordHash] =
            await Promise.all([
                bcrypt.hash(adminPlainPwd, 10),
                bcrypt.hash(user1PlainPwd, 10),
                bcrypt.hash(user2PlainPwd, 10)
            ]);

        // 4. Création des 3 comptes par défaut (1 admin + 2 utilisateurs)
        // Account exige role_id : le champ `role` n'existe pas dans le modèle.
        const [adminAccount, firstUserAccount, secondUserAccount] =
            await Promise.all([
                Account.create(
                    {
                        email: adminEmail,
                        password_hash: adminPasswordHash,
                        is_active: true,
                        role_id: adminRole.id
                    },
                    { transaction }
                ),
                Account.create(
                    {
                        email: user1Email,
                        password_hash: user1PasswordHash,
                        is_active: true,
                        role_id: userRole.id
                    },
                    { transaction }
                ),
                Account.create(
                    {
                        email: user2Email,
                        password_hash: user2PasswordHash,
                        is_active: true,
                        role_id: userRole.id
                    },
                    { transaction }
                )
            ]);

        // 5. Crée les profils User associés aux comptes.
        // Les catégories, notes et tâches doivent être liées à users.id, pas directement
        // à accounts.id.
        const [adminUser, firstUser, secondUser] = await Promise.all([
            User.create(
                { firstname: "Admin", lastname: "Taskly", account_id: adminAccount.id },
                { transaction }
            ),
            User.create(
                { firstname: "Test", lastname: "User", account_id: firstUserAccount.id },
                { transaction }
            ),
            User.create(
                { firstname: "Second", lastname: "User", account_id: secondUserAccount.id },
                { transaction }
            )
        ]);

        // 6. Catégories de référence pour le premier utilisateur de test (`user1`)
        const workCategoryUser1 = await Category.create(
            {
                name: "Travail",
                color: "#EF4444",
                user_id: firstUser.id
            },
            { transaction }
        );

        const leisureCategoryUser1 = await Category.create(
            {
                name: "Loisirs",
                color: "#2563EB",
                user_id: firstUser.id
            },
            { transaction }
        );

        // Catégorie appartenant au deuxième utilisateur (`user2`), utile pour tester
        // qu'un autre utilisateur ne peut pas lier ou modifier cette catégorie (`403`)
        const secondUserCategory = await Category.create(
            {
                name: "Projets User 2",
                color: "#8B5CF6",
                user_id: secondUser.id
            },
            { transaction }
        );

        // Catégorie appartenant à l'administrateur
        await Category.create(
            {
                name: "Administration",
                color: "#10B981",
                user_id: adminUser.id
            },
            { transaction }
        );

        // 7. Notes de référence pour `user1` (favorite + archivée)
        await Note.bulkCreate(
            [
                {
                    title: "Note favorite",
                    content: "Contenu de référence épinglé en favori.",
                    is_favorite: true,
                    is_archived: false,
                    category_id: workCategoryUser1.id,
                    user_id: firstUser.id
                },
                {
                    title: "Note archivée",
                    content: "Cette note doit être exclue de GET /notes/ par défaut.",
                    is_favorite: false,
                    is_archived: true,
                    category_id: leisureCategoryUser1.id,
                    user_id: firstUser.id
                }
            ],
            { transaction }
        );

        // 8. Tâches de référence pour `user1` et `user2`
        await Task.bulkCreate(
            [
                {
                    title: "Vérifier la suite des tests d'intégration",
                    status: "pending",
                    priority: "medium",
                    category_id: workCategoryUser1.id,
                    user_id: firstUser.id
                },
                {
                    title: "Tâche déjà terminée",
                    status: "completed",
                    priority: "low",
                    category_id: leisureCategoryUser1.id,
                    user_id: firstUser.id
                },
                {
                    title: "Tâche privée du second utilisateur",
                    status: "pending",
                    priority: "high",
                    category_id: secondUserCategory.id,
                    user_id: secondUser.id
                }
            ],
            { transaction }
        );

        // Valide toutes les insertions d'un seul bloc
        await transaction.commit();
        console.log(
            "✅ Checkpoint réinitialisé avec 3 comptes (1 admin + 2 users) et données de référence."
        );
    } catch (error) {
        // Annule tout en cas d'erreur pour garder une base cohérente
        await transaction.rollback();
        console.error("❌ Erreur pendant le reset/seed :", error.message);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
}

resetAndSeed();