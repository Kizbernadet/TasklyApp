# 📋 Sprint Plan : Tests d'Intégration du Module Tâches (TaskController)

## Objectifs globaux du Sprint
1. **Valider le middleware de sécurité :** S'assurer qu'aucune action sur les tâches n'est possible sans un cookie de session valide.
2. **Tester le cycle de vie complet d'une tâche (CRUD) :** Création, Récupération, Modification, Suppression.
3. **Valider l'isolation des données :** Vérifier qu'un utilisateur ne peut manipuler *que* ses propres tâches et ses propres catégories.
4. **Valider la gestion des erreurs et des contraintes métier :** Catégories inexistantes/non autorisées, données invalides (erreurs de validation Sequelize) et ressources introuvables (`404`).

---

## 🚀 Étape 1 : Tests de la Route de Santé (`GET /tasks/test`)
* **Objectif :** Valider que le routeur des tâches est bien monté et que le middleware laisse passer les requêtes authentifiées.
* **Cas à tester :**
  * **Cas nominal :** Accès avec un cookie de session valide $\rightarrow$ Statut `200` et message de confirmation.
  * **Cas d'erreur :** Accès sans cookie de session $\rightarrow$ Statut `401` (refusé par le middleware).

---

## 📝 Étape 2 : Tests de Création de Tâche (`POST /tasks/`)
* **Objectif :** Valider la création d'une tâche rattachée au profil utilisateur connecté.
* **Cas à tester :**
  * **Cas nominal (Minimal) :** Création avec uniquement les champs obligatoires (ex: titre) $\rightarrow$ Statut `201`, statut par défaut (`'pending'`), priorité par défaut (`'medium'`).
  * **Cas nominal (Complet avec catégorie) :** Création avec tous les champs et un `category_id` valide appartenant à l'utilisateur $\rightarrow$ Statut `201`.
  * **Cas d'erreur 403 (Catégorie non autorisée) :** Tentative d'associer une catégorie qui n'appartient pas à l'utilisateur $\rightarrow$ Statut `403` ("Catégorie invalide ou non autorisée").
  * **Cas d'erreur 400 (Validation Sequelize) :** Envoi de données non conformes (ex: champ manquant ou valeur de statut non autorisée) $\rightarrow$ Statut `400` ("Données invalides").
  * **Cas d'erreur 401 (Non authentifié) :** Tentative de création sans être connecté $\rightarrow$ Statut `401`.

---

## 🔍 Étape 3 : Tests de Récupération des Tâches (`GET /tasks/`)
* **Objectif :** Récupérer la liste des tâches de l'utilisateur connecté, triées par date décroissante et incluant les détails des catégories.
* **Cas à tester :**
  * **Cas nominal :** Récupération réussie $\rightarrow$ Statut `200`, tableau de tâches retourné, trié du plus récent au plus ancien, avec les attributs de catégorie (`id`, `name`, `color`).
  * **Cas d'erreur 401 (Non authentifié) $\rightarrow$ Statut `401`.**

---

## 🔄 Étape 4 : Tests de Mise à Jour d'une Tâche (`PATCH /tasks/:id`)
* **Objectif :** Modifier partiellement ou totalement une tâche existante en s'assurant de son appartenance.
* **Cas à tester :**
  * **Cas nominal :** Modification réussie (ex: changer le statut ou le titre) $\rightarrow$ Statut `200` et tâche mise à jour retournée.
  * **Cas d'erreur 404 (Tâche introuvable ou non autorisée) :** Tentative de modifier une tâche qui n'existe pas ou qui appartient à un autre utilisateur $\rightarrow$ Statut `404` ("Tâche non trouvée ou non autorisée").
  * **Cas d'erreur 403 (Catégorie invalide) :** Tentative de rattacher une nouvelle catégorie invalide lors de la mise à jour $\rightarrow$ Statut `403`.
  * **Cas d'erreur 401 (Non authentifié) $\rightarrow$ Statut `401`.**

---

## 🗑️ Étape 5 : Tests de Suppression d'une Tâche (`DELETE /tasks/:id`)
* **Objectif :** Supprimer une tâche en vérifiant les contrôles de sécurité et d'existence.
* **Cas à tester :**
  * **Cas nominal :** Suppression réussie d'une tâche existante appartenant à l'utilisateur $\rightarrow$ Statut `200` ("Tâche supprimée avec succès").
  * **Cas d'erreur 404 (Introuvable ou déjà supprimée) :** Tentative de supprimer une tâche inexistante ou non autorisée $\rightarrow$ Statut `404`.
  * **Cas d'erreur 401 (Non authentifié) $\rightarrow$ Statut `401`.**




# Fonctionnalités à ajouter pour les prochaines versions 

Dans le module Gestion des comptes - Authentification 
- Ajouter un système de connexion avec un service externe de courriels electroniques comme Gmail, Outlook, Hotmail, etc...
- Modifier 