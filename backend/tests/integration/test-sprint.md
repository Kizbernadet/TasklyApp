# 📋 Master Sprint Plan Validé : Tests d'Intégration (Taskly)

## Objectifs Globaux

1. **Sécurité transversale :** S'assurer que le middleware d'authentification (`authMiddleware`) protège systématiquement toutes les routes (exigeant un cookie de session valide).
2. **Approche Bottom-Up :** Respecter la hiérarchie des dépendances de la base de données (`Account` / `User` -> `Category` -> `Note` / `Task`).
3. **Pattern AAA (*Arrange, Act, Assert*) :** Structurer chaque test unitaire d'intégration de manière rigoureuse et autonome.
4. **Règle de code :** Produire un code systématiquement très commenté (intention de chaque étape, rôle des variables, raisons de sécurité, cas d'erreur et points d'adaptation).

---

## 📂 Phase 0 : Le Socle d'Authentification & Gestion des Mots de Passe (Authentification terminée, reset en cours ⏳)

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
* [x] **Configuration PostgreSQL locale/PgAdmin :** Connexion locale vérifiée avec `127.0.0.1:5432`, base `taskly`, utilisateur `postgres`, `DATABASE_URL` vide et variables `DB_*` actives.
* [x] **Vérification SQL :** Présence confirmée de `password_reset_tokens`, des sept tables métier et de `SequelizeMeta`; cible vérifiée avec `current_database()`, `current_schema()` et `current_user`.
* [ ] **Suite du flux de réinitialisation :** Finaliser `authController.js` (`forgotPassword` avec réponse neutre `200` et `resetPassword` avec `bcrypt` + marquage `used_at`), puis remplacer les quatre scénarios `test.todo` de `auth.test.js` par des assertions actives.
* [ ] **Tests Postman :** Ajouter les scénarios Postman pour `forgot-password` et `reset-password`.



---

## 📂 Phase 1 : Le Module Catégories (`CategoryController`)

* **Dépendance :** Requiert uniquement un `User` authentifié.

| Fait | Route & Méthode | Scénario | Conditions & Prérequis | Données d'entrée | Résultat Attendu (Assert) |
| --- | --- | --- | --- | --- | --- |
| [x] | **`GET /categories/test`** | Santé (Authentifié) | **Utilisateur connecté** (cookie valide). | Aucune (`credentials: 'include'`) | **Statut `200`** + `"connexion reussie | la route fonctionne"` |
| [x] | **`GET /categories/test`** | Santé (Non authentifié) | **Aucune session active** (cookie absent). | Aucune | **Statut `401`** (Bloqué par `authMiddleware`) |
| [x] | **`POST /categories/`** | Création nominale complète | **Utilisateur connecté** + Nom unique. | `{ name: "test-category-<uuid>", color: couleur autorisée aléatoire }` | **Statut `201`** + Objet catégorie avec ID et couleur spécifiée |
| [x] | **`POST /categories/`** | Création nominale par défaut | **Utilisateur connecté** + Nom unique. | `{ name: "Loisirs" }` | **Statut `201`** + Couleur par défaut (`#2563EB`) |
| [x] | **`POST /categories/`** | Erreur doublon (`400`) | **Utilisateur connecté** + Nom déjà existant pour ce compte. | Nom créé lors du test précédent | **Statut `400`** + Message de doublon `"Tu as déjà créé une catégorie avec ce nom-là !"`, statut `"duplicate"` |
| [x] | **`GET /categories/`** | Récupération de la liste | **Utilisateur connecté** + Au moins une catégorie existante. | Aucune | **Statut `200`** + Tableau trié par ordre alphabétique croissant (`name ASC`) |
| [x] | **`PUT /categories/:id`** | Mise à jour nominale | Catégorie existante appartenant à l'utilisateur courant. | `{ name, color }` | **Statut `200`** + Message de succès et catégorie mise à jour |
| [x] | **`PUT /categories/:id`** | Catégorie inexistante | ID absent de la base. | `{ name, color }` | **Statut `404`** + `"Catégorie non trouvée."` |
| [x] | **`PUT /categories/:id`** | Catégorie appartenant à un tiers | Catégorie du second utilisateur, session du premier utilisateur. | `{ name, color }` | **Statut `403`** + `"Accès non autorisé."` |
| [x] | **`DELETE /categories/:id`** | Suppression nominale | Catégorie existante appartenant à l'utilisateur courant. | Aucune | **Statut `200`** + `"Catégorie supprimée avec succès."` |
| [x] | **`DELETE /categories/:id`** | Catégorie déjà supprimée/inexistante | Même ID après suppression ou ID absent. | Aucune | **Statut `404`** + `"Catégorie non trouvée."` |
| [x] | **`DELETE /categories/:id`** | Catégorie appartenant à un tiers | Catégorie du second utilisateur, session du premier utilisateur. | Aucune | **Statut `403`** + `"Accès non autorisé."` |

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
* **Connexion PostgreSQL locale :** PostgreSQL est maintenant accessible avec les variables `DB_*`; Neon reste disponible via `DATABASE_URL` lorsqu'elle est renseignée.
* **Reset/Seed :** `npm run db:reset-seed` recrée les rôles, trois comptes, trois profils, quatre catégories, deux notes et trois tâches dans une transaction.
* **Centralisation des tests :** Création de `tests/integration/testConfig.js` pour centraliser les URLs, comptes administrateur/utilisateurs, données invalides, couleurs autorisées et générateurs uniques.
* **Tests d'Intégration `category.test.js` :** Connexion (`beforeAll`) avec extraction du cookie `token=`, tests `GET /categories/test` (`200` / `401`) et `POST /categories/` (`201` personnalisé, `201` défaut, `400` doublon).
* **Validation Jest :** Suite catégories vérifiée avec 12 tests réussis. La suite globale a été vérifiée précédemment avec 17 tests réussis avant l'ajout final des étapes détaillées PUT/DELETE.
* **Module Catégories complet :** Les parcours `GET`, `POST`, `GET liste`, `PUT` et `DELETE` sont désormais couverts. Les cas nominaux, doublon, ressource inexistante et accès interdit ont été vérifiés.

---

## État où tu t'es arrêté

* **Base de données locale / pgAdmin :** La base `taskly` est accessible, les sept tables sont présentes et les migrations sont conservées dans `SequelizeMeta`.
* **Reset/Seed :** `npm run db:reset-seed` termine avec succès; aucune erreur `role_id`, `account_id`, `user_id` ou couleur ne subsiste dans le seed.
* **Suite de la réinitialisation de mot de passe :** `authRoutes.js` expose les routes, mais `forgotPassword` et `resetPassword` restent à compléter dans `authController.js`; quatre tests restent en `todo`.
* **Tests `category.test.js` :** Les parcours `GET /categories/test`, `POST`, `GET`, `PUT` et `DELETE` sont actifs. Les cas nominal, doublon, `404`, `403` et tri `name ASC` sont vérifiés.
* **Configuration centralisée :** Les trois suites d'intégration utilisent maintenant `testConfig.js` pour les URL et les données.

---

## La suite et suggestions

1. **Indispensable — Brancher la réinitialisation de mot de passe :** Implémenter `forgotPassword` et `resetPassword`, insérer les jetons hachés, gérer l'expiration et `used_at`, puis remplacer les quatre tests `todo`.
2. **Indispensable — Améliorer les validations catégories :** Gérer `SequelizeValidationError` lors d'un `PUT` afin qu'un nom vide ou une couleur hors liste retourne `400` au lieu de `500`.
3. **Indispensable — Finaliser les tests Notes :** Vérifier la création minimale, la catégorie optionnelle, le contenu obligatoire, l'isolation par utilisateur et le tri favoris/récents.
4. **Indispensable — Finaliser les tests Tâches :** Vérifier les statuts/priorités, la catégorie autorisée, l'isolation par utilisateur, `PATCH` et `DELETE`.

---

## Fonctionnalités à prévoir

| Fonctionnalité | Classification | Raison |
|---|---|---|
| Archivage automatique des anciens jetons de reset | Indispensable sécurité | Réduit la durée d'exposition et empêche plusieurs jetons actifs pour un même compte |
| Envoi réel de l'e-mail de réinitialisation | Indispensable métier | Permet au processus `forgot-password` d'être utilisable hors tests |
| Vérification explicite du doublon lors d'un `PUT` catégorie | Indispensable fiabilité | Évite de compter sur la traduction PostgreSQL/Sequelize d'une violation unique |
| Pagination des listes catégories, notes et tâches | Évolution ultérieure | Utile pour de grands volumes, sans nécessité pour les données actuelles |
| Recherche ou filtres avancés | Évolution ultérieure | Amélioration UX après stabilisation des CRUD principaux |
| Soft delete / corbeille | Évolution ultérieure | Demande produit non nécessaire pour les erreurs actuelles de suppression |
| Interface de gestion des rôles | Hors sprint actuel | Un rôle `admin`/`user` suffit pour les permissions actuelles |