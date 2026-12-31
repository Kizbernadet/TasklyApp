# Interfaces présentes et manquantes

## Interfaces réellement présentes

| Interface | État | Observation |
|---|---|---|
| Connexion | Présente | Login API et bascule vers inscription |
| Inscription | Présente | Validation locale du mot de passe |
| Déconnexion | Partielle | Nettoyage local uniquement |
| Dashboard | Placeholder | Écran non construit |
| Notes | Placeholder | Aucun contenu ni CRUD |
| Tâches | Fonctionnelle en grande partie | Lecture, création, édition, suppression et statut |
| Paramètres | Placeholder | Affiche un message "non configuré" |
| Page introuvable | Présente | Affichage générique |

## Interfaces manquantes

### Tableau de bord

Le dashboard doit vraisemblablement fournir :

- nombre total de tâches ;
- tâches terminées ;
- tâches en attente ;
- tâches à échéance proche ;
- répartition par priorité ;
- répartition par catégorie ;
- tâches récentes ;
- accès rapide à la création.

Ces informations doivent provenir du backend ou être calculées à partir des données déjà chargées.

### Gestion des notes

Le backend expose déjà :

- `POST /notes/`
- `GET /notes/`

Mais aucune vue frontend réelle ni CRUD complet n'est disponible. Il manque :

- liste des notes ;
- création ;
- visualisation ;
- édition ;
- suppression ;
- recherche ;
- gestion de l'état vide ;
- gestion des erreurs API.

### Gestion complète des catégories

La création et la lecture sont présentes au niveau API/frontend. Il manque dans l'interface :

- gestion dédiée des catégories ;
- modification ;
- suppression ;
- gestion des conflits ;
- réponse lorsque une catégorie est utilisée par des tâches ;
- état vide ;
- recherche effective ;
- indicateur de chargement ;
- distinction claire entre création et modification.

### Profil utilisateur

Le backend expose `GET /users/me`, mais aucune interface ne charge ni affiche le profil. Il manque :

- nom et prénom ;
- adresse email ;
- rôle ;
- photo ou avatar ;
- données du compte ;
- modification éventuelle du profil.

### Mot de passe oublié

Le backend expose les routes de récupération. Le frontend ne contient aucune interface pour :

- demander un lien ou un token ;
- saisir l'email ;
- saisir le nouveau mot de passe ;
- confirmer le nouveau mot de passe ;
- gérer le token expiré ou déjà utilisé.

### Paramètres

Une interface de paramètres doit être créée pour :

- modifier le profil ;
- modifier le mot de passe ;
- gérer les catégories ;
- choisir le thème ;
- supprimer le compte ;
- afficher les informations de session ;
- se déconnecter via l'API.

### Recherche globale

Aucune recherche globale n'est disponible depuis la sidebar. Elle pourrait rechercher simultanément tâches, notes et catégories.

### États système

Les interfaces doivent aussi prévoir :

- chargement ;
- erreur réseau ;
- serveur indisponible ;
- données vides ;
- session expirée ;
- permissions insuffisantes ;
- pagination ou chargement progressif ;
- retour à une vue précédente.

