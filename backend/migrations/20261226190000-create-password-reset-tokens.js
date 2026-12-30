/**
 * Migration Sequelize pour créer la table `password_reset_tokens`.
 * - `up(queryInterface, Sequelize)` : exécute la création de la table et de ses index/contraintes.
 * - `down(queryInterface)` : supprime la table si l'on doit annuler (rollback) cette migration.
 */
export async function up(queryInterface, Sequelize) {
    await queryInterface.createTable('password_reset_tokens', {
        // Clé primaire auto-incrémentée (`SERIAL` / `INTEGER` auto-incrémenté)
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false
        },

        // Clé étrangère pointant vers `accounts.id`
        account_id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            references: {
                model: 'accounts', // Nom exact de la table des comptes (correspond à `tableName: 'accounts'`)
                key: 'id'
            },
            onUpdate: 'CASCADE', // Si l'ID du compte change, met à jour la clé étrangère
            onDelete: 'CASCADE'  // Si le compte est supprimé, supprime automatiquement ses jetons de reset
        },

        // Hash SHA-256 (64 caractères hexadécimaux) du jeton de réinitialisation
        // Jamais le jeton brut : protège les jetons en cas de lecture non autorisée de la base
        token_hash: {
            type: Sequelize.STRING(64),
            allowNull: false,
            unique: true // Garantit qu'un même hash ne peut pas être inséré deux fois
        },

        // Date et heure d'expiration du jeton (ex. +15 minutes après création)
        expires_at: {
            type: Sequelize.DATE,
            allowNull: false
        },

        // Date d'utilisation du jeton (`null` tant qu'il n'a pas été consommé)
        used_at: {
            type: Sequelize.DATE,
            allowNull: true,
            defaultValue: null
        },

        // Date de création de l'enregistrement (cohérent avec `underscored: true` et `timestamps: true`)
        created_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
        }
    });

    // Index sur `account_id` pour accélérer la recherche des jetons associés à un compte donné
    await queryInterface.addIndex('password_reset_tokens', ['account_id'], {
        name: 'idx_password_reset_tokens_account_id'
    });
}

export async function down(queryInterface) {
    // Supprime proprement la table lors d'un rollback de migration
    await queryInterface.dropTable('password_reset_tokens');
}