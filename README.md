# Taskly — Application de gestion de tâches et notes

Ce dépôt contient Taskly — une application web simple pour gérer tâches, catégories et notes. Le projet est divisé en deux parties principales :

- backend/ : API RESTful Node.js (Express) avec Sequelize (Postgres)
- frontend/ : client léger (Vite) utilisant Tailwind / DaisyUI

Cette documentation donne toutes les instructions nécessaires pour démarrer le projet en local (Windows) et explique les variables d'environnement, la configuration de la base de données, et des conseils de dépannage.

---

## Aperçu rapide

Fonctionnalités principales:
- Authentification par JWT stocké dans un cookie httpOnly
- Gestion des comptes, profils utilisateurs
- CRUD pour Tâches, Catégories et Notes
- Séparation Account / User / Role (modèle relationnel)

Technologies:
- Backend : Node.js, Express, Sequelize, PostgreSQL
- Frontend : Vite, JavaScript, TailwindCSS, DaisyUI

---

## Arborescence importante

- backend/
  - app.js                 # entrée du serveur
  - config/database.js     # connexion Sequelize (lit .env)
  - models/                # modèles Sequelize (Account, User, Role, Task, Note, Category)
  - controllers/           # logique métier (auth, tasks, notes, categories, user)
  - routes/                # routes Express
  - test-db.js             # script d'inspection / diagnostic de la BDD

- frontend/
  - src/                   # fichiers JS du client
  - package.json           # scripts Vite

- docs/                    # diagrammes et notes de conception

---

## Pré-requis

- Node.js (>=16)
- npm
- PostgreSQL (accessible depuis l'ordinateur de développement)
- Un client psql / pgAdmin pour créer la base de données et insérer des données initiales

---

## Variables d'environnement

Créer un fichier `.env` dans `backend/` contenant au minimum :

```
# Serveur
PORT=3000

# PostgreSQL
DB_NAME=taskly_db
DB_USER=taskly_user
DB_PASSWORD=supersecret
DB_HOST=127.0.0.1
DB_PORT=5432

# JWT
JWT_SECRET=uneCleTrèsSecrete
JWT_EXPIRES_IN=1d
```

Note : adapter les valeurs à votre contexte. `process.env` est lu par `backend/config/database.js` et par les contrôleurs d'authentification.

---

## Démarrage — backend

1. Ouvrir un terminal PowerShell à la racine `C:\Users\DILITECH\Documents\Projectos\Taskly\2.1`.

2. Installer les dépendances backend :

```
cd backend
npm install
```

3. Créer la base de données PostgreSQL (exemple avec psql) :

```ps1
# ouvrir psql (ou utiliser pgAdmin)
psql -U postgres
# dans psql :
CREATE DATABASE taskly_db;
CREATE USER taskly_user WITH ENCRYPTED PASSWORD 'supersecret';
GRANT ALL PRIVILEGES ON DATABASE taskly_db TO taskly_user;
\q
```

Adaptez `taskly_db`, `taskly_user`, `supersecret` si vos variables d'environnement diffèrent.

4. Insérer les rôles nécessaires (exécuter dans la DB cible) :

```sql
-- se connecter à la DB taskly_db puis :
CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255)
);

INSERT INTO roles (name, description) VALUES
('user', 'Utilisateur standard'),
('admin', 'Administrateur')
ON CONFLICT DO NOTHING;
```

Remarque : si vous préférez laisser Sequelize créer les tables, vous pouvez ajouter un petit script de synchronisation (non fourni par défaut). Le dépôt contient `backend/test-db.js` qui permet d'authentifier la connexion et de tester l'accès aux tables/modèles.

5. Lancer le serveur en mode développement :

```
npm run dev
```

Le backend écoute par défaut sur `http://localhost:3000` (modifiable via `PORT`).

---

## Démarrage — frontend

1. Ouvrir un deuxième terminal

```
cd frontend
npm install
npm run dev
```

2. Par défaut Vite démarre sur `http://localhost:5173`. Le frontend fait des requêtes vers `http://localhost:3000` (voir constantes `API_*` dans `frontend/src/...`).

Important : les appels fetch côté client utilisent `credentials: 'include'` (pour envoyer/recevoir le cookie JWT). Le backend doit permettre les cookies cross-site.

---

## Script de diagnostic (test-db.js)

Le fichier `backend/test-db.js` vérifie :
- Connexion Sequelize
- Compter les enregistrements des tables
- Tester une association Account-Role

Pour l'exécuter :

```
cd backend
node test-db.js
```

Cela permet d'identifier rapidement les problèmes de connexion ou de mapping.

---

## Points importants et dépannage

1. Cookies & JWT en développement
- Le backend envoie le cookie avec `httpOnly: true` et `secure: true` (dans `authController.js`). `secure: true` n'enverra le cookie QUE sur HTTPS. Pour du développement local en HTTP, soit :
  - Configurer `secure: false` temporairement dans `authController.js` (pas recommandé en production)
  - Ou exécuter le frontend en HTTPS et accéder via https://localhost
- Le frontend utilise `fetch(..., credentials: 'include')` — garder cette option pour que le cookie soit envoyé.
- CORS est configuré dans `app.js` avec origin: `http://localhost:5173` et `credentials: true`. Si vous changez le port ou l'URL du frontend, adaptez cette valeur.

2. Erreurs courantes
- "SequelizeConnectionError": vérifier .env (DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME) et que Postgres accepte les connexions.
- Problèmes de cookie non présent : vérifier `secure` + `sameSite`. En développement, `sameSite: 'lax'` / `none` + secure:false peut aider mais attention à la sécurité.
- Erreurs de validation Sequelize : lire les messages retournés par l'API (les contrôleurs renvoient souvent des erreurs claires pour les validations).

3. Initialisation des données
- Le projet suppose l'existence d'au moins un rôle `user`. Insérer via SQL (voir section plus haut) ou créer via un endpoint d'administration si vous en ajoutez un.

4. Logs & diagnostic
- Les contrôleurs loggent les erreurs sur la console. Pour plus de détails, activer `logging: console.log` dans `backend/config/database.js` (actuellement `logging: false`).

---

## Sécurité & production
- Ne jamais stocker JWT_SECRET dans le dépôt. Utiliser un gestionnaire de secrets en production.
- Mettre `secure: true` pour les cookies quand vous êtes en HTTPS (production)
- Utilisez une stratégie de rotation / révocation si nécessaire pour les tokens
- Chiffrer les mots de passe : le projet utilise bcrypt (v6+) — vérifiez le coût (salt rounds) selon vos besoins.

---

## Prochaines suggestions (optionnelles)
- Ajouter un script `npm run seed` pour insérer automatiquement les rôles et un compte admin
- Ajouter une commande `npm run migrate` ou utiliser Sequelize CLI pour gérer les migrations
- Fournir un `docker-compose.yml` pour démarrer Postgres + backend + frontend facilement
- Documenter les contrats d'API (ex: OpenAPI / Postman collection)

---

Si vous le souhaitez, je peux :
- Générer le `README.md` détaillé (fait)
- Ajouter un script de seed pour créer les rôles et un utilisateur admin
- Créer un petit script `sync-db.js` pour exécuter `sequelize.sync({ alter: true })` en dev
- Rédiger un guide d'installation Docker

Dites-moi laquelle de ces actions je dois effectuer ensuite.
