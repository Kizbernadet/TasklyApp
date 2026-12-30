// Importation des types de données Sequelize (INTEGER, STRING, DATE, etc.)
import { DataTypes } from 'sequelize';

// Importation de l'instance unique de connexion à la base de données,
// exactement comme dans `account.js`, afin que tous les modèles partagent la même connexion
import sequelize from '../config/database.js';

// Définition du modèle `PasswordResetToken` représentant les jetons de réinitialisation de mot de passe
const PasswordResetToken = sequelize.define(
    'PasswordResetToken', // Nom du modèle dans Sequelize
    {
        // Clé primaire auto-incrémentée (`id`) gérée automatiquement par Sequelize
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        // Clé étrangère reliant ce jeton au compte (`Account`) concerné
        account_id: {
            type: DataTypes.INTEGER,
            allowNull: false, // Un jeton appartient obligatoirement à un compte existant
            references: {
                model: 'accounts', // Nom de la table cible (identique à `tableName: 'accounts'` dans `account.js`)
                key: 'id'        // Colonne référencée dans la table `accounts`
            },
            onDelete: 'CASCADE' // Si le compte est supprimé, ses jetons de réinitialisation sont supprimés avec lui
        },

        // Empreinte (hash SHA-256) du jeton aléatoire envoyé à l'utilisateur
        // On ne stocke jamais le jeton brut en base pour limiter l'impact en cas de fuite de données
        token_hash: {
            type: DataTypes.STRING(64), // Un hash SHA-256 encodé en hexadécimal fait toujours 64 caractères
            allowNull: false,         // Obligatoire
            unique: true              // Empêche deux jetons d'avoir exactement le même hash
        },

        // Date et heure d'expiration du jeton (ex. +15 minutes après sa création)
        expires_at: {
            type: DataTypes.DATE,
            allowNull: false // Tout jeton doit avoir une durée de vie limitée dans le temps
        },

        // Date à laquelle le jeton a été consommé (`null` tant qu'il n'a pas encore servi)
        used_at: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: null // Permet de vérifier facilement qu'il s'agit d'un jeton à usage unique non utilisé
        }
    },
    {
        tableName: 'password_reset_tokens', // Nom explicite de la table en base (cohérent avec `tableName: 'accounts'`)
        underscored: true,                  // Utilise le snake_case (`created_at`, etc.) pour les champs gérés par Sequelize
        timestamps: true,                   // Active la gestion automatique des timestamps
        updatedAt: false                    // Pas besoin de `updated_at` ici : seul `used_at` marque l'utilisation du jeton
    }
);

// Export par défaut pour rester cohérent avec `account.js` et faciliter l'import dans `models/index.js`
export default PasswordResetToken;