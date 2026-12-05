# TASKLY — AUTOMATED TESTING CHEAT SHEET

> **Objectif :** disposer d'une référence technique réutilisable pour organiser, configurer, exécuter et comprendre les tests automatisés d'un projet.
>
> Ce document doit permettre de retrouver rapidement les bonnes pratiques, les commandes, les structures de fichiers et les procédures nécessaires pour mettre en place des tests.
>
> **Principe pédagogique :** chaque procédure doit être comprise avant d'être automatisée. L'objectif est de pouvoir reproduire les opérations de manière autonome sur d'autres projets.

---

# 1. OBJECTIFS DES TESTS

Le système de tests de TASKLY repose sur trois catégories principales.

| Catégorie | Objectif | Périmètre |
|---|---|---|
| Tests unitaires | Vérifier individuellement une unité de code | Fonctions, méthodes, services, logique métier |
| Tests d'intégration | Vérifier la communication entre plusieurs composants | Backend, BDD, client API, services |
| Tests de workflows (E2E) | Vérifier un parcours fonctionnel complet | Frontend → Backend → BDD |

## 1.1 Tests unitaires — Unit Tests

Ils permettent de vérifier qu'une fonction ou une unité logique produit le résultat attendu indépendamment du reste du système.

Exemples :
- Vérification d'une fonction de validation.
- Vérification d'une fonction de calcul.
- Vérification d'une méthode métier.
- Vérification d'une fonction JavaScript du frontend.

## 1.2 Tests d'intégration — Integration Tests

Ils permettent de vérifier que plusieurs composants fonctionnent correctement ensemble.

Exemples :
- Backend ↔ PostgreSQL.
- Sequelize ↔ modèles.
- Modèles ↔ relations.
- Routes Express ↔ contrôleurs.
- Client API du frontend ↔ réponses HTTP.

Une distinction importante :

- Les tests du client API peuvent être réalisés dans le frontend avec des réponses simulées.
- La vérification de la communication réelle entre le frontend et le backend appartient aux workflows globaux.

## 1.3 Tests de workflows — End-to-End Tests

Ils permettent de vérifier un parcours complet dans des conditions proches de l'utilisation réelle.

Exemples :
- Inscription → connexion → accès au dashboard.
- Connexion → création d'une tâche → vérification de son enregistrement.
- Création d'une note → consultation → modification.
- Connexion administrateur → gestion d'un utilisateur.

---

# 2. ORGANISATION DES FICHIERS ET DOSSIERS

## 2.1 Arborescence validée pour TASKLY

```text
TASKLY/
│
├── backend/
│   ├── src/
│   │
│   ├── tests/
│   │   ├── unitaires/
│   │   └── integrations/
│   │
│   └── package.json
│
├── frontend/
│   ├── src/
│   │
│   ├── tests/
│   │   ├── unitaires/
│   │   └── integrations/
│   │
│   └── package.json
│
├── tests/
│   └── workflows/
│
└── ...
```

## 2.2 Justification de l'organisation

### Backend

Contient les tests qui concernent directement le fonctionnement interne du backend.

- `unitaires/` : tests indépendants des fonctions et de la logique métier.
- `integrations/` : tests des interactions entre le backend, Sequelize, PostgreSQL et les composants internes.

### Frontend

Contient les tests qui concernent directement le fonctionnement interne du frontend.

- `unitaires/` : tests des fonctions JavaScript et de la logique frontend.
- `integrations/` : tests du client API, de la gestion des réponses et des interactions entre composants frontend.

### Tests globaux

Le dossier `tests/workflows/` contient les tests qui traversent plusieurs applications.

Exemple :

```text
Utilisateur
    ↓
Frontend
    ↓
Backend / REST API
    ↓
Sequelize
    ↓
PostgreSQL
```

Ces tests permettent de vérifier que les différentes couches fonctionnent ensemble.

## 2.3 Règle d'organisation

Ne pas créer de dossiers supplémentaires sans besoin concret.

Chaque dossier doit :
- avoir une responsabilité identifiable ;
- répondre à un besoin réel ;
- éviter les doublons ;
- faciliter la maintenance.

Les dossiers supplémentaires (helpers, fixtures, configuration commune, etc.) seront créés uniquement lorsque leur nécessité sera démontrée.

---

# 3. ENVIRONNEMENTS DE TEST

Prévoir une séparation entre les environnements :

| Environnement | Utilisation |
|---|---|
| Development | Développement quotidien |
| Test | Exécution des tests automatisés |
| Production | Application réelle et données réelles |

## 3.1 Règle de sécurité

Les tests ne doivent jamais manipuler accidentellement les données de développement ou de production.

Prévoir :
- Une configuration spécifique aux tests.
- Une base PostgreSQL de test indépendante.
- Des données de test contrôlées.
- Un nettoyage des données après les tests lorsque nécessaire.
- Une vérification de l'environnement avant toute opération destructive.

Exemple de fichier de configuration envisagé :

```text
backend/.env.test
```

Ce fichier ne doit pas être versionné s'il contient des informations sensibles.

---

# 4. COMMANDES À PRÉVOIR

Les commandes suivantes constituent la convention d'exécution envisagée.

**Attention : elles ne sont exécutables que lorsque les scripts correspondants auront été configurés dans les fichiers `package.json`.**

## 4.1 Backend

Depuis le dossier backend :

```bash
cd backend
```

Tests unitaires :

```bash
npm run test:unit
```

Tests d'intégration :

```bash
npm run test:integration
```

Ensemble des tests backend :

```bash
npm test
```

## 4.2 Frontend

Depuis le dossier frontend :

```bash
cd frontend
```

Tests unitaires :

```bash
npm run test:unit
```

Tests d'intégration :

```bash
npm run test:integration
```

Ensemble des tests frontend :

```bash
npm test
```

## 4.3 Workflows complets

Depuis la racine de TASKLY :

```bash
npm run test:e2e
```

Cette commande devra notamment permettre de lancer les tests nécessitant plusieurs services.

## 4.4 Exécution globale

Commande envisagée :

```bash
npm run test
```

Objectif : orchestrer les tests unitaires, les tests d'intégration et les workflows complets.

L'orchestration sera configurée lorsque les outils et les dépendances auront été choisis.

---

# 5. ORDRE DE MISE EN PLACE

Ordre de travail retenu pour TASKLY :

1. Examiner l'architecture existante.
2. Identifier les dépendances et configurations actuelles.
3. Définir les outils de test adaptés.
4. Configurer les tests unitaires du backend.
5. Configurer les tests unitaires du frontend.
6. Configurer les tests d'intégration Backend ↔ BDD.
7. Configurer les tests d'intégration propres au frontend.
8. Vérifier la communication réelle Frontend ↔ Backend.
9. Construire les workflows complets.
10. Centraliser les commandes d'exécution.
11. Documenter les procédures et les résultats.

Cet ordre constitue un plan de mise en œuvre. Les cas de test précis seront définis progressivement.

---

# 6. MÉTHODE D'APPRENTISSAGE ET DE CONSTRUCTION

Pour chaque nouveau test, suivre systématiquement cette méthode :

### Étape 1 — Identifier le besoin

Quel comportement souhaite-t-on vérifier ?

### Étape 2 — Identifier les composants concernés

Quels fichiers, fonctions, services ou applications interviennent ?

### Étape 3 — Déterminer le type de test

S'agit-il d'un test unitaire, d'intégration ou de workflow ?

### Étape 4 — Comprendre la logique

Identifier :
- Les données d'entrée.
- Le résultat attendu.
- Les éventuelles erreurs.
- Les conditions particulières.

### Étape 5 — Construire le test

Écrire le test progressivement et comprendre chaque instruction.

### Étape 6 — Exécuter le test

Identifier la commande utilisée et interpréter son résultat.

### Étape 7 — Vérifier les scénarios d'échec

S'assurer que le test détecte également les comportements incorrects.

### Étape 8 — Documenter

Ajouter à cette cheat sheet les commandes, les procédures et les connaissances réutilisables.

---

# 7. PRINCIPES À RETENIR

- Un test doit vérifier un comportement identifiable.
- Un test réussi ne garantit pas que toute l'application fonctionne correctement.
- Les tests unitaires, d'intégration et E2E sont complémentaires.
- Les tests doivent être reproductibles.
- Les données de test doivent être maîtrisées.
- Les tests ne doivent pas dépendre inutilement de données réelles.
- Les erreurs doivent être compréhensibles et exploitables.
- Chaque commande doit avoir une responsabilité claire.
- Ne pas ajouter de dépendance sans justification.
- Comprendre le fonctionnement avant de multiplier les automatisations.

---

# 8. PROGRESSION DU RÉFÉRENTIEL

Les rubriques suivantes seront complétées au fur et à mesure des validations.

| Sujet | État |
|---|---|
| Classification des tests | Validé |
| Arborescence générale | Validé |
| Justification des dossiers | Validé |
| Convention de nommage des commandes | À configurer |
| Choix des frameworks de test | À étudier |
| Configuration PostgreSQL de test | À construire |
| Tests unitaires backend | À construire |
| Tests unitaires frontend | À construire |
| Intégration Backend ↔ BDD | À construire |
| Intégration frontend | À construire |
| Workflows E2E | À construire |
| Rapport de tests | À définir |
| Orchestration globale | À construire |

---

**Philosophie du document :**

Ce référentiel doit répondre à des questions pratiques :

- Comment organiser les tests d'un nouveau projet ?
- Où placer chaque test ?
- Quelles dépendances installer et pourquoi ?
- Quelles commandes exécuter ?
- Comment configurer un environnement de test ?
- Comment vérifier une intégration ?
- Comment construire un workflow complet ?
- Comment interpréter un résultat d'exécution ?

L'objectif final est de pouvoir reproduire cette organisation et ces procédures de manière autonome sur de futurs projets.




# TESTS UNITAIRES - CAS PRATIQUES

