# Interactions utilisateur

## Authentification

La vue `views/login.js` comprend deux modes dans une même carte :

- connexion ;
- inscription.

### Connexion

`tryLogin()` envoie :

```text
POST /auth/login
Content-Type: application/json
credentials: include
body: { email, password }
```

Après réponse :

- 200 ouvre une confirmation puis appelle `navigateTo("dashboard")` ;
- 401 ouvre le dialogue d'identifiants invalides ;
- 500 ouvre le dialogue d'erreur serveur ;
- une panne réseau est transformée en erreur 500 locale.

### Inscription

`TrySignUp()` envoie `lastname`, `firstname`, `email` et `password` à `POST /auth/signup`.

Avant l'envoi :

- tous les champs doivent être remplis ;
- le mot de passe doit respecter les règles définies ;
- les deux mots de passe doivent correspondre.

Les règles vérifiées sont :

- 8 caractères minimum ;
- 32 caractères maximum ;
- une majuscule ;
- une minuscule ;
- un chiffre ;
- un caractère spécial parmi `!@#$%`.

Après un 201, le formulaire est réinitialisé et l'écran de connexion est affiché.

## Catégories

`interactions/categoryInteractions.js` contient les fonctions principales :

- `tryFetchCategories()` récupère `GET /categories`;
- `tryCreateCategory()` vérifie les doublons puis appelle `POST /categories`;
- les fonctions update et delete sont déclarées mais non implémentées.
- `displayCategoriesList()` et les listeners de recherche, ajout rapide et conteneur sont incomplets.

Malgré cela, la création rapide est également implémentée directement dans `dialogRouter.js` lors de la création d'une tâche.

## LocalStorage

Les clés actuellement utilisées sont :

| Clé | Contenu |
|---|---|
| `tasks` | Dernière liste de tâches reçue |
| `tasks_categories` | Dernière liste de catégories reçue |
| `app_categories` | Clé retirée à la déconnexion mais peu documentée |

Le `localStorage` n'est pas une source fiable pour les données après expiration de session ou modification depuis un autre onglet. Il sert surtout de cache et de préchargement des formulaires.

## Délégation d'événements

Sur la liste des tâches, les listeners sont placés sur `#tasksContainer` plutôt que sur chaque carte. Le code identifie ensuite l'action avec `closest()` :

- `.btn-detail`
- `.btn-edit`
- `.btn-delete`
- `.task-status-checkbox`

Cette technique évite d'attacher chaque bouton individuellement après chaque nouveau rendu.

## Dialogues

`openDialog()` prend en charge :

- succès ;
- avertissement ;
- erreur ;
- redirection d'authentification ;
- confirmation de suppression ;
- détails de tâche ;
- édition de tâche ;
- création de tâche ;
- création de catégorie ;
- filtre ;
- sélection de catégorie.

Les success dialogs se ferment automatiquement après 1.5 seconde. Les autres dialogues restent ouverts jusqu'à une action utilisateur ou une fermeture explicite.

## Points de robustesse

Plusieurs chemins peuvent produire des erreurs inattendues :

- les données injectées dans `innerHTML` ne sont pas échappées ;
- certaines fonctions utilisent `reject()` sans que `reject` soit déclaré ;
- certaines promesses peuvent rester en attente ;
- les listeners sont ajoutés après chaque injection, ce qui peut créer des montages différents selon les routes ;
- les succès et les pannes réseau sont transformés en dialogues génériques plutôt que via un système d'état central.

