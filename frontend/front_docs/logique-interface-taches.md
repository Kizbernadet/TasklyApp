# Logique de l'interface des tâches

## Vue

La fonction `renderTasksView()` dans `views/taskView.js` construit :

- un bouton pour créer une tâche ;
- un bouton de tri ;
- un bouton de filtrage ;
- un titre de section ;
- un conteneur `#tasksContainer`.

La vue ne contient pas les données. Elles sont ajoutées dynamiquement après son affichage.

## États JavaScript

`interactions/tasksInteractions.js` maintient plusieurs variables :

| Variable | Rôle |
|---|---|
| `tasksState` | Toutes les tâches reçues du serveur |
| `tasksProperties` | Noms des propriétés disponibles |
| `filteredTasks` | Tableau actuellement affiché |
| `categoriesState` | Cache des catégories |
| `filteredcategories` | Variable préparée mais non utilisée |

## Chargement initial

`initTasksEvents()` lance `tryFetchTasks()`.

`tryFetchTasks()` :

1. affiche un spinner ;
2. envoie `GET /tasks/` avec les cookies ;
3. en cas de 401 ou 403, ouvre un dialogue de session expirée ;
4. en cas de 200, récupère les tâches ;
5. initialise les états ;
6. sauvegarde le résultat dans `localStorage.tasks` ;
7. rend les cartes.

En cas d'erreur réseau ou de statut non géré, une modale d'erreur est ouverte.

## Affichage d'une tâche

`createTaskCard(task)` dans `components/taskCard.js` :

- crée une `div` avec `data-id` ;
- ajoute une couleur de bordure selon la priorité ;
- ajoute une opacité pour une tâche terminée ;
- affiche le titre ;
- affiche la date limite formatée ;
- affiche la catégorie imbriquée ;
- affiche la priorité ;
- affiche le statut ;
- fournit les boutons détails, édition et suppression.

Les mappers sont centralisés dans `utils/utils.js` :

- `getPriorityConfig()` transforme `low`, `medium` et `high` ;
- `getStatusConfig()` transforme `pending` et `completed` ;
- `formatTaskDeadline()` produit une date lisible en français.

## Création

Lors du clic sur `#btn-open-create-task` :

1. les catégories sont récupérées via `tryFetchCategories()` ;
2. `openDialog("taskCreateForm")` affiche le formulaire ;
3. le formulaire retourne un objet contenant titre, description, priorité, échéance et catégorie ;
4. `tryCreateTask()` envoie `POST /tasks/` ;
5. en cas de succès, la liste est rechargée ;
6. une modale de succès est affichée.

## Modification

Lors du clic sur `.btn-edit` :

1. l'identifiant est extrait de la carte ;
2. la tâche correspondante est trouvée dans `tasksState` ;
3. `openDialog("taskEditForm", ..., taskId)` ouvre le formulaire ;
4. les valeurs sont préchargées depuis `localStorage.tasks` ;
5. les champs modifiés sont envoyés via `PATCH /tasks/:id` ;
6. la liste est rechargée en cas de succès.

La modale ne prend pas actuellement en charge toutes les propriétés créables. Elle modifie titre, description, priorité et échéance.

## Suppression

Lors du clic sur `.btn-delete` :

1. une confirmation `confirmDelete` est ouverte ;
2. si elle est acceptée, `DELETE /tasks/:id` est appelé ;
3. en cas de succès, la liste est rechargée.

## Changement de statut

Le checkbox de tâche déclenche un événement `change` :

- cochée : statut `completed` ;
- décochée : statut `pending` ;
- `PATCH /tasks/:id` est appelé avec `{ status }`.

Le code actuel ne recharge les tâches que lorsqu'un statut est validé et considéré comme terminé. La logique peut donc diverger lorsque l'utilisateur décoche une tâche.

## Tri et filtre

Le bouton Trier inverse un booléen `filterState` puis utilise `sortTasksByDate(tasksState)`.

Le bouton Filtrer ouvre `criteriaFilter`. Cette modale construit des choix pour :

- titre ;
- statut ;
- priorité ;
- échéance ;
- date de création ;
- date de modification ;
- catégorie.

Les critères sont retournés par la promesse, mais leur application n'est pas actuellement reliée à `filteredTasks` dans `initTasksEvents()`. Il s'agit donc d'une interface préparée mais non finalisée.

