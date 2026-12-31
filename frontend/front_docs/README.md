# Documentation frontend Taskly

## Objet

Cette documentation explique le frontend Taskly comme s'il devait être repris par une personne qui découvre le projet.

Elle décrit l'état actuel observé dans `frontend/src`, les responsabilités des principaux fichiers, les interfaces disponibles, les fonctionnalités encore absentes et les actions recommandées pour stabiliser puis faire évoluer l'application.

## Organisation des documents

1. [Stack technique](./stack-technique.md) - technologies, dépendances, configuration et compilation.
2. [Architecture et routage](./architecture-et-routage.md) - démarrage de l'application, SPA, vues, composants et structure des fichiers.
3. [Logique d'une interface](./logique-interface-taches.md) - parcours complet de la vue des tâches.
4. [Interactions](./interactions.md) - événements utilisateur, dialogues, API et stockage local.
5. [Interfaces manquantes](./interfaces-manquantes.md) - écrans absents ou incomplets.
6. [Suggestions d'amélioration](./suggestions-amelioration.md) - corrections prioritaires et bonnes pratiques.
7. [Roadmap globale](./roadmap-sprints.md) - phases ordonnées en plusieurs sprints.

## Constats transversaux

- Le frontend est une SPA en JavaScript natif avec Vite. Aucun framework comme React ou Vue n'est utilisé.
- Les vues sont des fonctions qui retournent du HTML sous forme de chaînes de caractères.
- Le DOM est injecté puis instrumenté par des fonctions d'initialisation d'événements.
- Les données sont principalement récupérées avec `fetch` et synchronisées en partie dans `localStorage`.
- L'application construit actuellement sans erreur avec `npm run build`.
- Plusieurs zones sont encore des squelettes, des placeholders ou des fonctions en cours d'implémentation.

