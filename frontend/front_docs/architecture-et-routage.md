# Architecture et routage

## Principe général

Taskly est une SPA composée de deux niveaux de navigation :

1. Une page racine contrôlée par `src/router.js` : login ou dashboard.
2. Une zone centrale contrôlée par `switchViews()` : dashboard, notes, tâches ou paramètres.

Le conteneur HTML principal est `#main` dans `index.html`. Toutes les vues lui sont injectées par `innerHTML`.

## Cycle de démarrage

1. Vite charge `src/router.js` depuis `index.html`.
2. `document.addEventListener("DOMContentLoaded", interfaceController)` démarre l'application.
3. `interfaceController()` lit `#main[data-page]`.
4. Si `data-page = login`, le formulaire d'authentification est rendu.
5. Si `data-page = dashboard`, le template principal avec sidebar est rendu.
6. La vue interne par défaut devient `dashboard`.

## Routage de premier niveau

`navigateTo(pageName)` change `data-page` puis appelle `interfaceController()`.

Routes principales observées :

- `login`
- `dashboard`

La déconnexion fait actuellement uniquement :

- retirer `app_categories` du `localStorage` ;
- remettre la page sur `login`.

Elle n'appelle pas encore explicitement la route backend `POST /auth/logout`.

## Routage des sous-vues

`viewRegistry` associe des noms techniques à des fonctions de rendu :

| Nom | Fonction | État |
|---|---|---|
| `dashboard` | `renderDashboard` | Placeholder fonctionnel |
| `tasks` | `renderTasksView` | Implémentée |
| `notes` | `renderNotesView` | Placeholder |
| `settings` | `renderSettingView` | Placeholder |
| `notfound` | `renderNotFoundPage` | Implémentée |

`switchViews(viewName)` injecte le HTML dans `#main-content`. Pour `tasks`, il initialise ensuite les interactions des tâches et des catégories.

## Structure du dashboard

`components/dashboardTemplate.js` génère :

- la sidebar ;
- le bouton d'ouverture ou fermeture ;
- les liens Dashboard, Notes, Tâches et Paramètres ;
- le bouton de déconnexion ;
- la zone `#main-content`.

## Sidebar

L'état ouvert/fermé est représenté par une checkbox `#sidebar-toggle`. À l'ouverture, le code affiche les textes et augmente la largeur à 16.67 %. À la fermeture, il réduit la largeur à 80 px.

## Dialogues

Les dialogues sont gérés séparément par `dialogRouter.js` :

- `dialogRegistry` associe un type logique à une fonction de rendu ;
- `openDialog()` crée un wrapper DOM ;
- `closeDialog()` retire le wrapper correspondant ;
- certaines fonctions utilisent une promesse pour retourner une donnée, une confirmation ou une annulation.

## Organisation recommandée à retenir

Une personne reprenant le projet doit comprendre cette séquence :

```text
router.js
  -> rend une vue
  -> initialise ses listeners
  -> les interactions appellent les fonctions API
  -> dialogRouter.js affiche les confirmations/formulaires
  -> tasksInteractions.js actualise les state et le DOM
```

