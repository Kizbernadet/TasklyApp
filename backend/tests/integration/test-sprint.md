# 📋 Master Sprint Plan Validé : Tests d'Intégration (Taskly)

## Objectifs Globaux
1. **Sécurité transversale :** S'assurer que le middleware d'authentification (`authMiddleware`) protège systématiquement toutes les routes (exigeant un cookie de session valide).
2. **Approche Bottom-Up :** Respecter la hiérarchie des dépendances de la base de données (User -> Category -> Note / Task).
3. **Pattern AAA (*Arrange, Act, Assert*) :** Structurer chaque test unitaire d'intégration de manière rigoureuse et autonome.

---

## 📂 Phase 0 : Le Socle d'Authentification (Terminé ✅)
* **Objectif :** Valider l'entrée dans l'application et la sécurité des sessions par cookies (`HttpOnly`, `Secure`, `SameSite=None`).
* **Routes couvertes (`auth.test.js`) :**
  * `POST /auth/login` (Succès admin, erreurs `401` pour compte inexistant ou mauvais mot de passe).
  * `POST /auth/logout` (Test séquentiel avec chaînage login/logout via `credentials: 'include'`).
  * `POST /auth/signup` (Succès `201` et gestion des doublons d'email `409`).

---

## 📂 Phase 1 : Le Module Catégories (`CategoryController`)
* **Dépendance :** Requiert uniquement un `User` authentifié.

| Route & Méthode | Scénario | Conditions & Prérequis | Données d'entrée | Résultat Attendu (Assert) |
| :--- | :--- | :--- | :--- | :--- |
| **`GET /categories/test`** | Santé (Authentifié) | **Utilisateur connecté** (cookie valide). | Aucune (`credentials: 'include'`) | **Statut `200`** + `"Mon route fonctionne"` |
| **`GET /categories/test`** | Santé (Non authentifié) | **Aucune session active** (cookie absent). | Aucune | **Statut `401`** (Bloqué par `authMiddleware`) |
| **`POST /categories/`** | Création nominale complète | **Utilisateur connecté** + Nom unique. | `{ name: "Travail", color: "#ef4444" }` | **Statut `201`** + Objet catégorie avec ID et couleur spécifiée |
| **`POST /categories/`** | Création nominale par défaut | **Utilisateur connecté** + Nom unique. | `{ name: "Loisirs" }` | **Statut `201`** + Couleur par défaut (`#3b82f6`) |
| **`POST /categories/`** | Erreur doublon (`400`) | **Utilisateur connecté** + Nom déjà existant pour ce compte. | `{ name: "Travail" }` (en doublon) | **Statut `400`** + Message de doublon (`SequelizeUniqueConstraintError`) |
| **`GET /categories/`** | Récupération de la liste | **Utilisateur connecté** + Au moins une catégorie existante. | Aucune | **Statut `200`** + Tableau trié par ordre alphabétique croissant (`name ASC`) |

---

## 📝 Phase 2 : Le Module Notes (`NoteController`)
* **Dépendance :** Requiert un `User` authentifié et gère une liaison optionnelle avec une `Category`.

| Route & Méthode | Scénario | Conditions & Prérequis | Données d'entrée | Résultat Attendu (Assert) |
| :--- | :--- | :--- | :--- | :--- |
| **`GET /notes/test`** | Santé (Authentifié) | **Utilisateur connecté** (cookie valide). | Aucune | **Statut `200`** + `"la route fonctionne"` |
| **`POST /notes/`** | Création nominale minimale | **Utilisateur connecté**. | `{ title: "Idée", content: "Texte..." }` | **Statut `201`** + `is_favorite: false`, `category_id: null` |
| **`POST /notes/`** | Création nominale complète | **Utilisateur connecté** + Une **catégorie valide** existante appartenant à l'utilisateur. | `{ title: "Projet", content: "...", is_favorite: true, category_id: 1 }` | **Statut `201`** + Note liée à la catégorie et marquée favorite |
| **`POST /notes/`** | Erreur contenu vide (`400`) | **Utilisateur connecté**. | `{ title: "Test", content: "   " }` | **Statut `400`** + `"Le contenu de la note ne peut pas être vide."` |
| **`POST /notes/`** | Erreur catégorie invalide (`403`) | **Utilisateur connecté** + Un `category_id` inexistant ou appartenant à un tiers. | `{ title: "Test", content: "...", category_id: 999 }` | **Statut `403`** + `"Catégorie invalide."` |
| **`GET /notes/`** | Récupération filtrée et triée | **Utilisateur connecté** + Notes en base (favorites et archivées). | Aucune | **Statut `200`** + Exclut `is_archived: true`, place les favorites en tête, puis trie par `created_at DESC` avec l'objet `category` inclus. |

---

## ⚡ Phase 3 : Le Module Tâches (`TaskController`)
* **Dépendance :** Requiert un `User` authentifié et s'appuie fortement sur les `Category`.

| Route & Méthode | Scénario | Conditions & Prérequis | Données d'entrée | Résultat Attendu (Assert) |
| :--- | :--- | :--- | :--- | :--- |
| **`GET /tasks/test`** | Santé (Authentifié) | **Utilisateur connecté** (cookie valide). | Aucune | **Statut `200`** + `"Mon route fonctionne"` |
| **`POST /tasks/`** | Création nominale minimale | **Utilisateur connecté**. | `{ title: "Acheter du pain" }` | **Statut `201`** + `status: 'pending'`, `priority: 'medium'` |
| **`POST /tasks/`** | Création avec catégorie | **Utilisateur connecté** + Une **catégorie valide** appartenant à l'utilisateur. | `{ title: "Bug fix", category_id: 1 }` | **Statut `201`** + Tâche liée au `category_id` |
| **`POST /tasks/`** | Erreur catégorie interdite (`403`) | **Utilisateur connecté** + Une catégorie appartenant à un **autre utilisateur**. | `{ title: "Hack", category_id: 2 }` | **Statut `403`** + `"Catégorie invalide ou non autorisée."` |
| **`POST /tasks/`** | Erreur validation (`400`) | **Utilisateur connecté**. | `{ title: "Test", status: "statut_inconnu" }` | **Statut `400`** + `"Données invalides"` |
| **`GET /tasks/`** | Récupération des tâches | **Utilisateur connecté** + Au moins une tâche créée. | Aucune | **Statut `200`** + Liste triée par `created_at DESC` avec l'objet `category` inclus |
| **`PATCH /tasks/:id`** | Mise à jour nominale | **Utilisateur connecté** + Une **tâche existante** appartenant à l'utilisateur. | `{ status: "completed" }` | **Statut `200`** + `"Tâche mise à jour !"` |
| **`PATCH /tasks/:id`** | Erreur tâche introuvable (`404`) | **Utilisateur connecté** + ID d'une tâche inexistante ou d'un **autre utilisateur**. | `{ status: "completed" }` | **Statut `404`** + `"Tâche non trouvée ou non autorisée."` |
| **`DELETE /tasks/:id`** | Suppression nominale | **Utilisateur connecté** + Une **tâche existante** appartenant à l'utilisateur. | Aucune (ID dans l'URL) | **Statut `200`** + `"Tâche supprimée avec succès."` |
| **`DELETE /tasks/:id`** | Erreur suppression (`404`) | **Utilisateur connecté** + ID d'une tâche déjà supprimée ou inexistante. | Aucune (ID dans l'URL) | **Statut `404`** + `"Tâche non trouvée ou déjà supprimée."` |