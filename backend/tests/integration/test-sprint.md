# 📋 Master Sprint Plan Validé : Tests d'Intégration (Taskly)

## Objectifs Globaux

1. **Sécurité transversale :** S'assurer que le middleware d'authentification (`authMiddleware`) protège systématiquement toutes les routes (exigeant un cookie de session valide).
2. **Approche Bottom-Up :** Respecter la hiérarchie des dépendances de la base de données (`Account` / `User` -> `Category` -> `Note` / `Task`).
3. **Pattern AAA (*Arrange, Act, Assert*) :** Structurer chaque test unitaire d'intégration de manière rigoureuse et autonome.
4. **Règle de code :** Produire un code systématiquement très commenté (intention de chaque étape, rôle des variables, raisons de sécurité, cas d'erreur et points d'adaptation).

---

## 📂 Phase 0 : Le Socle d'Authentification & Gestion des Mots de Passe (En cours ⏳)

* **Objectif :** Valider l'entrée dans l'application, la sécurité des sessions par cookies (`HttpOnly`, `Secure`, `SameSite=None`) et poser les fondations de la réinitialisation de mot de passe (`forgot-password` / `reset-password`) distincte du login externe (OAuth 2.0 / OIDC).
* **Routes d'authentification couvertes (`auth.test.js`) :**
* `POST /auth/login` (Succès admin, erreurs `401` pour compte inexistant ou mauvais mot de passe).
* `POST /auth/logout` (Test séquentiel avec chaînage login/logout via `credentials: 'include'`).
* `POST /auth/signup` (Succès `201` et gestion des doublons d'email `409`).


* **Avancement Réinitialisation de Mot de Passe (`forgot-password` / `reset-password`) :**
* [x] **Modélisation (`models/passwordResetToken.js` & `models/index.js`) :** Création du modèle dédié `PasswordResetToken` (`id`, `account_id`, `token_hash` SHA-256 64 car., `expires_at`, `used_at`, `created_at`) relié en `1:N` à `Account` (`onDelete: 'CASCADE'`) sans alourdir le modèle `Account` existant.
* [x] **Migration Sequelize (`migrations/20261226190000-create-password-reset-tokens.js`) :** Rédaction de la migration (`up` et `down`) avec clé étrangère vers `accounts(id)`, unicité de `token_hash` et index sur `account_id`.
* [x] **Configuration CLI & Connexion (`config/database.js`, `package.json`, `.sequelizerc`, `config/config.cjs`) :** Installation de `sequelize-cli`, configuration en CommonJS (`.sequelizerc` et `config/config.cjs`) compatible avec `"type": "module"` et la connexion SSL PostgreSQL (Neon) via `DATABASE_URL`.
* [x] **Exécution migration :** `npm run db:migrate:status` confirme que `20261226190000-create-password-reset-tokens.js` est à l'état `up` dans l'environnement `development`.
* [ ] **Vérification pgAdmin / SQL & Suite du flux :** Confirmer la cible (`current_database()`, `current_schema()`, `inet_server_addr()`) et la présence de `password_reset_tokens` / `SequelizeMeta` dans pgAdmin, puis finaliser `authRoutes.js`, `authController.js` (`forgotPassword` avec réponse neutre `200` et `resetPassword` avec `bcrypt` + marquage `used_at`), les tests Postman et `auth.test.js`.



---

## 📂 Phase 1 : Le Module Catégories (`CategoryController`)

* **Dépendance :** Requiert uniquement un `User` authentifié.

| Fait | Route & Méthode | Scénario | Conditions & Prérequis | Données d'entrée | Résultat Attendu (Assert) |
| --- | --- | --- | --- | --- | --- |
| [x] | **`GET /categories/test`** | Santé (Authentifié) | **Utilisateur connecté** (cookie valide). | Aucune (`credentials: 'include'`) | **Statut `200`** + `"Mon route fonctionne"` |
| [x] | **`GET /categories/test`** | Santé (Non authentifié) | **Aucune session active** (cookie absent). | Aucune | **Statut `401`** (Bloqué par `authMiddleware`) |
| [x] | **`POST /categories/`** | Création nominale complète | **Utilisateur connecté** + Nom unique. | `{ name: "Travail", color: "#ef4444" }` | **Statut `201`** + Objet catégorie avec ID et couleur spécifiée |
| [x] | **`POST /categories/`** | Création nominale par défaut | **Utilisateur connecté** + Nom unique. | `{ name: "Loisirs" }` | **Statut `201`** + Couleur par défaut (`#3b82f6`) |
| [x] | **`POST /categories/`** | Erreur doublon (`400`) | **Utilisateur connecté** + Nom déjà existant pour ce compte. | `{ name: "Travail" }` (en doublon) | **Statut `400`** + Message de doublon (`SequelizeUniqueConstraintError`) |
| [ ] | **`GET /categories/`** | Récupération de la liste | **Utilisateur connecté** + Au moins une catégorie existante. | Aucune | **Statut `200`** + Tableau trié par ordre alphabétique croissant (`name ASC`) |

---

## 📝 Phase 2 : Le Module Notes (`NoteController`)

* **Dépendance :** Requiert un `User` authentifié et gère une liaison optionnelle avec une `Category`.

| Fait | Route & Méthode | Scénario | Conditions & Prérequis | Données d'entrée | Résultat Attendu (Assert) |
| --- | --- | --- | --- | --- | --- |
| [ ] | **`GET /notes/test`** | Santé (Authentifié) | **Utilisateur connecté** (cookie valide). | Aucune | **Statut `200`** + `"la route fonctionne"` |
| [ ] | **`POST /notes/`** | Création nominale minimale | **Utilisateur connecté**. | `{ title: "Idée", content: "Texte..." }` | **Statut `201`** + `is_favorite: false`, `category_id: null` |
| [ ] | **`POST /notes/`** | Création nominale complète | **Utilisateur connecté** + Une **catégorie valide** existante appartenant à l'utilisateur. | `{ title: "Projet", content: "...", is_favorite: true, category_id: 1 }` | **Statut `201`** + Note liée à la catégorie et marquée favorite |
| [ ] | **`POST /notes/`** | Erreur contenu vide (`400`) | **Utilisateur connecté**. | `{ title: "Test", content: "   " }` | **Statut `400`** + `"Le contenu de la note ne peut pas être vide."` |
| [ ] | **`POST /notes/`** | Erreur catégorie invalide (`403`) | **Utilisateur connecté** + Un `category_id` inexistant ou appartenant à un tiers. | `{ title: "Test", content: "...", category_id: 999 }` | **Statut `403`** + `"Catégorie invalide."` |
| [ ] | **`GET /notes/`** | Récupération filtrée et triée | **Utilisateur connecté** + Notes en base (favorites et archivées). | Aucune | **Statut `200`** + Exclut `is_archived: true`, place les favorites en tête, puis trie par `created_at DESC` avec l'objet `category` inclus. |

---

## ⚡ Phase 3 : Le Module Tâches (`TaskController`)

* **Dépendance :** Requiert un `User` authentifié et s'appuie fortement sur les `Category`.

| Fait | Route & Méthode | Scénario | Conditions & Prérequis | Données d'entrée | Résultat Attendu (Assert) |
| --- | --- | --- | --- | --- | --- |
| [ ] | **`GET /tasks/test`** | Santé (Authentifié) | **Utilisateur connecté** (cookie valide). | Aucune | **Statut `200`** + `"Mon route fonctionne"` |
| [ ] | **`POST /tasks/`** | Création nominale minimale | **Utilisateur connecté**. | `{ title: "Acheter du pain" }` | **Statut `201`** + `status: 'pending'`, `priority: 'medium'` |
| [ ] | **`POST /tasks/`** | Création avec catégorie | **Utilisateur connecté** + Une **catégorie valide** appartenant à l'utilisateur. | `{ title: "Bug fix", category_id: 1 }` | **Statut `201`** + Tâche liée au `category_id` |
| [ ] | **`POST /tasks/`** | Erreur catégorie interdite (`403`) | **Utilisateur connecté** + Une catégorie appartenant à un **autre utilisateur**. | `{ title: "Hack", category_id: 2 }` | **Statut `403`** + `"Catégorie invalide ou non autorisée."` |
| [ ] | **`POST /tasks/`** | Erreur validation (`400`) | **Utilisateur connecté**. | `{ title: "Test", status: "statut_inconnu" }` | **Statut `400`** + `"Données invalides"` |
| [ ] | **`GET /tasks/`** | Récupération des tâches | **Utilisateur connecté** + Au moins une tâche créée. | Aucune | **Statut `200`** + Liste triée par `created_at DESC` avec l'objet `category` inclus |
| [ ] | **`PATCH /tasks/:id`** | Mise à jour nominale | **Utilisateur connecté** + Une **tâche existante** appartenant à l'utilisateur. | `{ status: "completed" }` | **Statut `200`** + `"Tâche mise à jour !"` |
| [ ] | **`PATCH /tasks/:id`** | Erreur tâche introuvable (`404`) | **Utilisateur connecté** + ID d'une tâche inexistante ou d'un **autre utilisateur**. | `{ status: "completed" }` | **Statut `404`** + `"Tâche non trouvée ou non autorisée."` |
| [ ] | **`DELETE /tasks/:id`** | Suppression nominale | **Utilisateur connecté** + Une **tâche existante** appartenant à l'utilisateur. | Aucune (ID dans l'URL) | **Statut `200`** + `"Tâche supprimée avec succès."` |
| [ ] | **`DELETE /tasks/:id`** | Erreur suppression (`404`) | **Utilisateur connecté** + ID d'une tâche déjà supprimée ou inexistante. | Aucune (ID dans l'URL) | **Statut `404`** + `"Tâche non trouvée ou déjà supprimée."` |

---

# Résumé de Session & Plan de Suite

## Résumé de la session

* **Architecture Mot de Passe (`PasswordResetToken`) :** Décision de conserver la table et le modèle `Account` intacts pour ce flux en créant une table dédiée `password_reset_tokens` (relation `1:N` avec `Account`, `token_hash` SHA-256, `expires_at`, `used_at`, `onDelete: 'CASCADE'`) ; modification de `Account` réservée à l'ajout futur d'un login externe (OAuth) si `password_hash` devient nullable.
* **Modèle & Associations :** Écriture de `models/passwordResetToken.js` (aligné sur `models/account.js` avec `sequelize` importé depuis `../config/database.js`) et ajout de la relation dans `models/index.js`.
* **Migrations Sequelize CLI :** Rédaction de la migration `migrations/20261226190000-create-password-reset-tokens.js`, installation de `sequelize-cli`, ajout de `.sequelizerc` et `config/config.cjs` (correction de l'erreur `__esModule` / `default` liée à `export default` dans `.sequelizerc` en passant à `module.exports`), et validation `up` via `npm run db:migrate:status`.
* **Tests d'Intégration `category.test.js` (rappel) :** Connexion (`beforeAll`) avec extraction du cookie `token=`, tests `GET /categories/test` (`200` / `401`), `POST /categories/` (`201` personnalisé, `201` défaut, `400` doublon) et diagnostic d'une `SequelizeValidationError` (`500` si une couleur hors liste n'est pas gérée en `400`).

---

## État où tu t'es arrêté

* **Base de données / pgAdmin :** La migration est marquée `up` dans `development`, mais la table n'apparaissait pas encore visuellement dans pgAdmin ; vérification prévue via `SELECT current_database(), current_schema(), inet_server_addr();`, `SELECT table_schema, table_name FROM information_schema.tables WHERE table_name IN ('password_reset_tokens', 'SequelizeMeta');` et `SELECT * FROM "SequelizeMeta";`.
* **Suite de la réinitialisation de mot de passe :** Rédaction de `authRoutes.js` et finalisation de `authController.js` (`forgotPassword` et `resetPassword`), tests Postman puis `auth.test.js`.
* **Tests `category.test.js` :** Bloc `GET /categories/` (`200` + tri `name ASC`) à finaliser, avec un mot de passe en clair connu pour l'utilisateur de test (un hash bcrypt existant ne peut pas être déchiffré), conservation de l'`id` créé pour les suites `PUT` / `DELETE`, et nettoyage des données de test.

---

## La suite et suggestions

1. **Confirmer la base cible dans pgAdmin :** Vérifier `current_database()` et `SequelizeMeta` pour s'assurer que pgAdmin et `DATABASE_URL` pointent vers la même base/branche Neon, puis actualiser l'arborescence.
2. **Brancher les routes et le contrôleur de réinitialisation :** Écrire `authRoutes.js` et `authController.js` (`forgotPassword` et `resetPassword`) avec des commentaires détaillés, puis tester sur Postman et dans `auth.test.js`.
3. **Finaliser `category.test.js` puis enchaîner sur Notes et Tâches :** Compléter les assertions `GET /categories/` (`200`, tableau, ordre `name ASC`), ajouter `PUT`/`DELETE` avec nettoyage, puis passer à `NoteController` et `TaskController`.