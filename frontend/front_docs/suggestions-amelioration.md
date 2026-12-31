# Suggestions d'amélioration

## Priorité critique

### 1. Fiabiliser l'état applicatif

Le frontend mélange `tasksState`, `filteredTasks`, les variables locales et `localStorage`.

Solution recommandée :

- conserver une source centrale de données ;
- rafraîchir les données après chaque mutation ;
- utiliser `localStorage` seulement comme cache ;
- faire reprendre les données serveur au rechargement.

### 2. Corriger le cycle des promesses des dialogues

`openDialog()` retourne une promesse, mais certains chemins appellent `reject()` sans variable `reject`, notamment lors de l'annulation de la sélection de catégorie.

Solution recommandée :

- définir une API explicite : `resolve(result)`, `resolve(null)` ou `resolve(false)` ;
- éviter `reject()` sauf avec un mécanisme de rejet réellement implémenté ;
- garantir qu'un bouton Annuler résolve toujours la promesse.

### 3. Ajouter un état de chargement global

Seule la vue des tâches contient un état de chargement explicite.

Solution recommandée :

- créer des composants réutilisables : spinner, erreur, liste vide ;
- désactiver les boutons pendant les requêtes ;
- empêcher les doublons de création ou suppression.

### 4. Éviter les données injectées sans échappement

Plusieurs titres, descriptions et noms sont injectés dans `innerHTML`.

Solution recommandée :

- échapper toutes les chaînes provenant du backend ou de l'utilisateur ;
- préférer des éléments DOM créés avec `textContent` lorsque possible ;
- centraliser les utilitaires d'échappement.

## Priorité élevée

### 5. Centraliser les appels API

Les URL sont construites plusieurs fois dans les fichiers de vues et d'interactions.

Solution recommandée :

- créer un module API avec les méthodes GET, POST, PATCH, PUT et DELETE ;
- centraliser les headers, cookies, erreurs HTTP et tentative de rafraîchissement de session ;
- conserver les fonctions métier au-dessus de ce module.

### 6. Finaliser les catégories

`tryUpdateCategory()`, `tryDeleteTask()`, `displayCategoriesList()` et plusieurs listeners sont incomplets.

Solution recommandée :

- compléter les appels API ;
- créer une gestion dédiée des catégories ;
- retirer les placeholders après implémentation.

### 7. Appliquer les filtres

La modale retourne les critères, mais l'interaction principale ne les applique pas.

Solution recommandée :

- définir une structure de filtre unique ;
- appliquer les propriétés avec une fonction pure ;
- maintenir filtre et tri comme deux états séparés ;
- afficher clairement les filtres actifs.

### 8. Corriger le statut d'une tâche

Le code actuel recharge les tâches uniquement dans certains cas liés à `completed`.

Solution recommandée :

- après chaque modification réussie, toujours recharger ou mettre à jour la tâche locale ;
- gérer explicitement les deux valeurs `pending` et `completed` ;
- remplacer le log conditionnel par une confirmation unique.

## Priorité moyenne

### 9. Réduire la complexité de `dialogRouter.js`

Ce fichier dépasse 700 lignes et mélange registre, rendu, création de tâches, création de catégories, filtres et listeners.

Solution recommandée :

- séparer les registres ;
- extraire les fonctions de formulaire ;
- utiliser une API de modale plus simple ;
- supprimer les anciennes implémentations dupliquées.

### 10. Nettoyer les variables et fichiers temporaires

Des fichiers comme `newVersion.js`, `oldversion.js`, `interactions/interactions.js` et `views/views.js` semblent expérimentaux ou incomplets.

Solution recommandée :

- vérifier qu'ils ne sont pas importés ;
- supprimer ceux qui ne servent plus ;
- conserver un seul ancien sprint dans Git plutôt que dans le dossier actif.

### 11. Ajouter des tests

Les principaux parcours à tester sont :

- login réussi ;
- login invalide ;
- inscription valide ;
- lecture des tâches ;
- création ;
- édition ;
- suppression ;
- changement de statut ;
- création de catégorie ;
- session expirée ;
- liste vide.

### 12. Améliorer l'accessibilité

Le projet utilise beaucoup de boutons sans type explicite, des SVG sans libellé et des actions fondées sur des couleurs.

Solution recommandée :

- ajouter des `aria-label` ;
- garder un focus visible ;
- permettre la fermeture par Escape ;
- bloquer le scroll en arrière-plan des modales ;
- annoncer les erreurs aux lecteurs d'écran ;
- éviter de porter une information uniquement par la couleur.

## Priorité UX

### 13. Stabiliser le responsive

Les composants utilisent beaucoup de largeurs fixes ou des grilles à plusieurs colonnes.

Solution recommandée :

- tester toutes les vues en mobile ;
- transformer la sidebar en menu mobile ;
- empiler les formulaires ;
- limiter les modales à la hauteur de l'écran ;
- ajouter des retours tactiles et de grands zones de clic.

### 14. Corriger les erreurs de contenu

Plusieurs messages contiennent des fautes ou des formulations techniques.

Exemples :

- "Tache" ;
- "Données prêtes pour l'envoi" dans le code ;
- "AUCUNE DATE LIMITE" ;
- logs visibles dans la console ;
- messages de fallback trop techniques.

Solution recommandée :

- centraliser les libellés dans un fichier de traductions ou constantes ;
- utiliser un français professionnel ;
- préserver les messages techniques uniquement dans les logs.
