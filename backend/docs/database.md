# MCD de la base de données Taskly

## 1. Présentation

Taskly utilise PostgreSQL via Sequelize. Deux modes de connexion sont pris en charge :

- PostgreSQL local/PgAdmin pour le développement, via `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST` et `DB_PORT`.
- PostgreSQL hébergé sur Neon via `DATABASE_URL`, avec SSL activé pour les URL Neon.

La connexion locale actuellement vérifiée utilise `127.0.0.1:5432`, la base `taskly` et l'utilisateur `postgres`. Les modèles utilisent `underscored: true` et la gestion automatique des colonnes `created_at`/`updated_at` lorsque les timestamps sont activés.

La base contient actuellement les entités suivantes :

- `roles`
- `accounts`
- `users`
- `password_reset_tokens`
- `categories`
- `notes`
- `tasks`

Le modèle a été complété par une table dédiée aux demandes de réinitialisation de mot de passe. Cette table ne modifie pas directement `accounts`.

Après le dernier reset/seed, l'état réel local est :

- 2 rôles : `admin` et `user`.
- 3 comptes : 1 administrateur et 2 utilisateurs.
- 3 profils utilisateurs associés aux comptes.
- 4 catégories.
- 2 notes.
- 3 tâches.
- Aucun jeton de réinitialisation en attente.

## 2. MCD

```mermaid
erDiagram
    ROLE {
        integer id PK
        varchar_100 name
        varchar_100 description
    }

    ACCOUNT {
        integer id PK
        varchar email UK
        varchar password_hash
        boolean is_active
        integer role_id FK
        datetime created_at
        datetime updated_at
    }

    USER {
        integer id PK
        varchar_100 firstname
        varchar_100 lastname
        integer account_id FK
        datetime created_at
        datetime updated_at
    }

    PASSWORD_RESET_TOKEN {
        integer id PK
        integer account_id FK
        varchar_64 token_hash UK
        datetime expires_at
        datetime used_at
        datetime created_at
    }

    CATEGORY {
        integer id PK
        varchar_100 name
        varchar_10 color
        integer user_id FK
        datetime created_at
        datetime updated_at
    }

    NOTE {
        integer id PK
        varchar_100 title
        text content
        boolean is_favorite
        boolean is_archived
        integer user_id FK
        integer category_id FK
        datetime created_at
        datetime updated_at
    }

    TASK {
        integer id PK
        varchar_100 title
        varchar_255 description
        varchar_50 status
        varchar_50 priority
        datetime deadline
        integer user_id FK
        integer category_id FK
        datetime created_at
        datetime updated_at
    }

    ROLE ||--o{ ACCOUNT : "attribue"
    ACCOUNT ||--|| USER : "possede"
    ACCOUNT ||--o{ PASSWORD_RESET_TOKEN : "demande"
    USER ||--o{ CATEGORY : "cree"
    USER ||--o{ NOTE : "redige"
    USER ||--o{ TASK : "gere"
    CATEGORY o|--o{ NOTE : "classe"
    CATEGORY o|--o{ TASK : "classe"
```

## 3. Cardinalités

| Association | Cardinalité |
|---|---|
| Rôle → Compte | `1:N` : un rôle peut être attribué à plusieurs comptes ; un compte possède un seul rôle |
| Compte → Utilisateur | `1:1` : un compte possède un profil utilisateur ; un utilisateur appartient à un compte |
| Compte → Jeton de réinitialisation | `1:N` : un compte peut avoir plusieurs jetons au cours du temps ; chaque jeton appartient à un compte |
| Utilisateur → Catégorie | `1:N` : un utilisateur peut créer plusieurs catégories |
| Utilisateur → Note | `1:N` : un utilisateur peut rédiger plusieurs notes |
| Utilisateur → Tâche | `1:N` : un utilisateur peut gérer plusieurs tâches |
| Catégorie → Note | `0:N` : une note peut être sans catégorie ; une catégorie peut contenir plusieurs notes |
| Catégorie → Tâche | `0:N` : une tâche peut être sans catégorie ; une catégorie peut contenir plusieurs tâches |

## 4. Modèle logique relationnel

```text
ROLE (
    id PK,
    name,
    description
)

ACCOUNT (
    id PK,
    email UNIQUE NOT NULL,
    password_hash NOT NULL,
    is_active NOT NULL,
    role_id FK NOT NULL,
    created_at NOT NULL,
    updated_at NOT NULL
)

USER (
    id PK,
    firstname NOT NULL,
    lastname NOT NULL,
    account_id FK UNIQUE NOT NULL,
    created_at NOT NULL,
    updated_at NOT NULL
)

PASSWORD_RESET_TOKEN (
    id PK,
    account_id FK NOT NULL,
    token_hash UNIQUE NOT NULL,
    expires_at NOT NULL,
    used_at NULL,
    created_at NOT NULL
)

CATEGORY (
    id PK,
    name NOT NULL,
    color NOT NULL,
    user_id FK NOT NULL,
    created_at NOT NULL,
    updated_at NOT NULL,
    UNIQUE(name, user_id)
)

NOTE (
    id PK,
    title NOT NULL,
    content NOT NULL,
    is_favorite NOT NULL,
    is_archived NOT NULL,
    user_id FK NOT NULL,
    category_id FK NULL,
    created_at NOT NULL,
    updated_at NOT NULL
)

TASK (
    id PK,
    title NOT NULL,
    description NULL,
    status NOT NULL,
    priority NOT NULL,
    deadline NULL,
    user_id FK NOT NULL,
    category_id FK NULL,
    created_at NOT NULL,
    updated_at NOT NULL
)
```

## 5. Règles propres aux jetons de réinitialisation

- `token_hash` contient l'empreinte SHA-256 du jeton aléatoire envoyé à l'utilisateur.
- Le jeton brut ne doit pas être enregistré dans PostgreSQL.
- `token_hash` est unique pour empêcher toute collision enregistrée.
- `expires_at` indique la fin de validité du jeton.
- `used_at = NULL` signifie que le jeton n'a pas encore été consommé.
- Après utilisation, `used_at` est renseigné avec la date de consommation.
- Un jeton est invalide lorsqu'il est utilisé, lorsqu'il a expiré ou lorsqu'il appartient à un compte supprimé.
- La suppression d'un compte entraîne celle de tous ses jetons grâce à `ON DELETE CASCADE`.
- Un index existe sur `password_reset_tokens.account_id` pour accélérer les recherches de jetons d'un compte.

## 6. Contraintes et comportements supprimés/modifiés

| Entité/FK | Comportement |
|---|---|
| `accounts.role_id` | Référence `roles.id` avec `ON DELETE CASCADE` et `ON UPDATE CASCADE` |
| `users.account_id` | Référence `accounts.id`, représente la relation 1:1, avec `ON DELETE CASCADE` |
| `password_reset_tokens.account_id` | Référence `accounts.id` avec `ON DELETE CASCADE` |
| `categories.user_id` | Référence `users.id` avec `ON DELETE CASCADE` |
| `notes.user_id` | Référence `users.id` avec `ON DELETE CASCADE` |
| `tasks.user_id` | Référence `users.id` avec `ON DELETE CASCADE` |
| `notes.category_id` | Référence `categories.id` avec suppression mise à `NULL` |
| `tasks.category_id` | Référence `categories.id` avec suppression mise à `NULL` |

Les doubles lignes `UNIQUE(name, user_id)` sur les catégories interdisent à un même utilisateur de créer deux catégories portant le même nom.

Ces règles ont été vérifiées directement dans PostgreSQL via `information_schema.referential_constraints`.

## 7. Données du reset/seed

Le script `config/reset_seed_db.js` recrée l'environnement de test dans une transaction :

1. Il vide les tables métier avec `TRUNCATE ... RESTART IDENTITY CASCADE`.
2. Il conserve l'historique des migrations `SequelizeMeta`.
3. Il recrée les rôles `admin` et `user`.
4. Il recrée trois comptes et leurs trois profils `User`.
5. Il ajoute deux catégories au premier utilisateur.
6. Il ajoute une catégorie au second utilisateur.
7. Il ajoute une catégorie à l'administrateur.
8. Il ajoute deux notes et trois tâches de référence.

Les catégories utilisent uniquement les couleurs autorisées par le modèle `Category` :
`#FFFFFF`, `#2563EB`, `#10B981`, `#EF4444`, `#F59E0B`, `#8B5CF6` ou `#64748B`.

Les tâches seedées utilisent les valeurs autorisées :

- `status` : `pending` ou `completed`.
- `priority` : `low`, `medium` ou `high`.

## 8. Points de vigilance

- `passwordResetToken.js` ne définit pas `updated_at`, conformément à l'objectif du modèle.
- La migration crée uniquement `created_at` pour cette table ; cela correspond au modèle avec `updatedAt: false`.
- `roles` ne possède volontairement ni `created_at` ni `updated_at`.
- `password_hash` reste obligatoire pour l'instant. Une authentification externe pourra être ajoutée plus tard en le rendant nullable.
- Avec Neon, `DATABASE_URL` doit pointer vers la bonne branche et contenir le mot de passe actuel.
- Avec PostgreSQL local, `DATABASE_URL` doit rester vide pour utiliser les variables `DB_*`.
- Le statut actuel vérifié concerne la base locale `taskly`; il ne prouve pas automatiquement l'état d'une autre base Neon ou d'un autre environnement.