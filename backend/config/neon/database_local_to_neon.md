# Workflow : Passer de la base locale (`pgAdmin`) à Neon (Taskly)

Ce document décrit les étapes et bonnes pratiques pour passer d'une base **PostgreSQL locale** (gérée via **pgAdmin**) à une base hébergée sur **Neon**, tout en conservant la possibilité de revenir en local.

---

## 1. Architecture de connexion

* **Base locale (`pgAdmin`) :** `DATABASE_URL` est vide dans `.env` et la connexion utilise les variables `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.
* **Base distante (`Neon`) :** `DATABASE_URL` contient la chaîne de connexion de la branche Neon ciblée (ex. branche `dev`), avec connexion SSL activée.
* **Accès via `pgAdmin` :** `pgAdmin` se connecte **directement à Neon** (hôte `*.neon.tech`, port `5432`, SSL activé). Il n'y a pas de liaison en chaîne `Backend -> pgAdmin -> Neon`.

---

## 2. Préparer les branches sur Neon

1. Crée un projet **Taskly** dans la console Neon.
2. Garde la branche principale (`main`) pour l'état de référence/production et crée une branche dédiée au développement (ex. `dev`).
3. Récupère la **Connection string** (`DATABASE_URL`) de la branche **`dev`** dans Neon.

---

## 3. Basculer `.env` de Local vers Neon

1. Ouvre le fichier `.env` du backend.
2. Renseigne `DATABASE_URL` avec l'URL de la branche `dev` de Neon :
   ```env
   DATABASE_URL=postgresql://<user>:<password>@<endpoint>.neon.tech/<dbname>?sslmode=require