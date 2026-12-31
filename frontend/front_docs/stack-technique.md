# Stack technique du frontend

## Technologies principales

| Technologie | Utilisation |
|---|---|
| JavaScript ES Modules | Langage principal des vues, composants, routes et interactions |
| Vite 7 | Serveur de développement et outil de compilation |
| Tailwind CSS 4 | Mise en forme utilitaire |
| DaisyUI 5 | Composants visuels préconçus : boutons, inputs, progress, badges |
| Axios | Dépendance installée, mais le code actuel utilise directement `fetch` |
| Lucide | Icônes SVG utilisées dans les templates |
| `localStorage` | Cache temporaire des tâches et catégories |
| Font Awesome CDN | Icônes chargées depuis une ressource externe dans `index.html` |

## Scripts disponibles

```bash
npm run dev
npm run build
npm run preview
```

- `dev` démarre Vite.
- `build` produit le dossier `dist`.
- `preview` lance un aperçu local du build.

## Configuration

`vite.config.js` active le plugin Tailwind :

```js
import tailwindcss from '@tailwindcss/vite'
```

`src/config/api.js` lit uniquement la variable d'environnement :

```js
export const API_URL = import.meta.env.VITE_API_URL;
```

Il faut donc fournir `VITE_API_URL` pour que les routes de connexion, tâches et catégories soient correctement construites.

## Architecture des styles

`src/style.css` centralise :

- l'import de Tailwind et DaisyUI ;
- les thèmes DaisyUI ;
- les polices locales Quicksand, Montserrat, Pacifico et Caveat ;
- les animations ;
- les classes métier telles que `.auth-card`, `.taskBox`, `.taskCard` et `.sidebar` ;
- le fond d'écran répété.

## Structure technique

```text
src/
  router.js             Routage de premier niveau
  dialogRouter.js       Registre et cycle de vie des dialogues
  components/           Templates réutilisables
  views/                Templates des écrans
  interactions/         Appels API et écouteurs DOM
  utils/                Formatage, mapping et tri
  config/               Configuration de l'API
  assets/               Polices et images
```

## Contrainte d'environnement

Le frontend doit être servi dans un contexte permettant l'envoi des cookies d'authentification. Toutes les requêtes API actuelles utilisent `credentials: "include"`. Le domaine, CORS et la configuration du cookie doivent donc être cohérents avec le backend.

