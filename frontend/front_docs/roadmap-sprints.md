# Roadmap globale des sprints

## Sprint 1 - Stabilisation technique

Objectif : rendre le frontend prévisible et facile à maintenir.

- centraliser les appels API ;
- supprimer ou remplacer les fichiers expérimentaux `newVersion.js`, `oldversion.js` et `views/views.js` s'ils ne sont pas utilisés ;
- corriger les imports sans extensions incohérents ;
- remplacer les données `localStorage` critiques par une source d'état serveur ;
- enlever les logs contenant des données utilisateurs ou mots de passe ;
- transformer les commentaires "À compléter" en backlog ou tâches d'implémentation ;
- ajouter une gestion centralisée des erreurs.

Critères de sortie :

- build reproductible ;
- aucune erreur console au chargement ;
- aucune promesse non résolue ;
- session invalide redirige réellement vers la connexion.

## Sprint 2 - Authentification complète

Objectif : couvrir tout le cycle de session.

- appeler `POST /auth/logout` ;
- afficher ou masquer les vues selon une session valide ;
- charger `GET /users/me` au démarrage ;
- ajouter "Mot de passe oublié" ;
- ajouter "Réinitialiser le mot de passe" ;
- améliorer les retours d'erreur ;
- empêcher les soumissions multiples ;
- protéger les routes internes côté frontend.

Critères de sortie :

- connexion, inscription, déconnexion et récupération fonctionnent ;
- une page privée ne reste pas accessible après expiration ;
- aucun secret ni mot de passe n'est conservé localement.

## Sprint 3 - Finaliser les tâches

Objectif : stabiliser tout le CRUD et les interactions des tâches.

- corriger le traitement du décochage ;
- corriger et appliquer réellement les filtres multicritères ;
- fiabiliser le tri ;
- rendre les catégories cohérentes dans le formulaire ;
- corriger l'édition qui doit prendre la catégorie existante ;
- ajouter chargement, liste vide, erreurs et pagination ;
- ajouter validation des champs ;
- éviter les doublons d'actions lors des clics.

Critères de sortie :

- chaque bouton CRUD est testé ;
- les filtres modifient réellement `filteredTasks` ;
- aucune donnée obsolète ne reste après modification.

## Sprint 4 - Catégories

Objectif : fournir une gestion complète des catégories.

- créer une vue dédiée ;
- implémenter PUT et DELETE ;
- gérer les doublons ;
- gérer les catégories utilisées ;
- ajouter recherche et état vide ;
- permettre depuis les paramètres une administration complète ;
- retirer les listes incomplètes de `categoryInteractions.js`.

Critères de sortie :

- les quatre opérations CRUD sont disponibles ;
- la liste de catégories reste synchronisée avec les tâches.

## Sprint 5 - Notes

Objectif : construire la fonctionnalité notes disponible côté backend.

- créer la vue liste ;
- créer la modale ou page d'édition ;
- implémenter lecture et création ;
- ajouter modification et suppression si les routes backend sont ajoutées ;
- ajouter recherche ;
- gérer les états système.

## Sprint 6 - Dashboard et profil

Objectif : transformer les placeholders en écrans utiles.

- construire les statistiques ;
- afficher les échéances proches ;
- afficher les catégories ;
- afficher les tâches récentes ;
- charger le profil utilisateur ;
- créer les paramètres ;
- ajouter choix du thème si nécessaire.

## Sprint 7 - Qualité et accès

Objectif : préparer une utilisation fiable.

- ajouter tests unitaires des utilitaires ;
- ajouter tests d'interactions ;
- ajouter tests E2E des parcours critiques ;
- vérifier responsive mobile ;
- vérifier clavier et écran ;
- vérifier contraste ;
- vérifier les textes, labels et focus ;
- définir un format de documentation évolutive.

