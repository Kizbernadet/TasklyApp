# 📋 Roadmap TaskView : Gestion des Filtres, Priorités et Statuts

Ce document recense les corrections, améliorations et fonctionnalités à implémenter dans la vue des tâches (`taskView`), classées par ordre de priorité technique.

---

## 🚨 P1 : Critique (Logique, Sécurité & Données)

### 1. Limitation rétroactive du calendrier (CREATE & UPDATE)
- **Objectif :** Interdire la sélection d'une date limite antérieure à la date du jour.
- **Action :** Ajouter dynamiquement l'attribut `min` sur les inputs HTML de type `date` dans `renderCreateFormDialog` et `renderEditFormDialog`.
- **Code cible :** `min="${new Date().toISOString().split('T')[0]}"`

### 2. [CORRECTION BUG] Injection du format de date dans l'Éditeur
- **Objectif :** Éviter un crash de validation HTML ou du serveur lors de la modification.
- **Action :** Dans `renderEditFormDialog`, s'assurer que `formatTaskDeadline(task.deadline, true)` (format `YYYY-MM-DD`) est bien injecté dans la valeur de l'input, et non la version textuelle humaine.

---

## 🛠️ P2 : Important (Fonctionnalités & Affichage)

### 3. Affichage du statut sur la `taskCard`
- **Objectif :** Identifier immédiatement l'état d'avancement d'une tâche sans ouvrir les détails.
- **Action :** Ajouter un indicateur visuel ou un badge textuel (`À faire`, `En cours`, `Terminée`) sur le composant de la carte.

### 4. Intégration du statut dans la modale de détails (`DialogTaskDetails`)
- **Objectif :** Rendre la vue complète conforme aux données réelles de la tâche.
- **Action :** Ajouter une zone dédiée au statut dans le conteneur HTML `dialog-wrapper-taskDetails`.

### 5. Gestion visuelle des tâches finalisées (Terminées)
- **Objectif :** Marquer distinctement l'achèvement d'une tâche.
- **Action :** Si le statut de la tâche est égal à "Terminée" :
  - Barrer le titre de la tâche (`line-through` en CSS / Tailwind).
  - Remplacer l'icône de la checkbox par un état coché/activé (`checked`).
  - *Optionnel :* Réduire légèrement l'opacité de la carte complète pour l'effet "archivé".

### 6. Rendre la Checkbox interactive depuis la carte
- **Objectif :** Permettre le passage au statut "Terminée" en un seul clic sans ouvrir de formulaire.
- **Action :** Ajouter un écouteur d'événement (`change` ou `click`) sur la checkbox de la carte pour déclencher la mise à jour du statut dans l'état local/base de données et re-rendre la vue.

---

## 🎨 P3 : Confort, Design & Filtres Globaux

### 7. Harmonisation colorimétrique globale des priorités
- **Objectif :** Aligner la charte graphique entre la `taskCard`, le `DialogTaskDetails` et les formulaires.
- **Action :** Standardiser les codes couleur Tailwind et les badges pour :
  - 🟢 **Basse (Low) :** Gamme `emerald` / Vert
  - 🟡 **Moyenne (Medium) :** Gamme `amber` / Orange-Jaune
  - 🔴 **Haute (High) :** Gamme `rose` / Rouge

### 8. Interconnexion avec les boutons filtres globaux
- **Objectif :** Faire réagir l'affichage aux boutons filtres de la barre d'outils supérieure (ex: "Toutes", "En cours", "Terminées").
- **Action :** Ajuster la fonction de filtrage principale pour qu'elle prenne en compte le statut modifié au point 5 et 6 lors du clic sur les filtres.

---

## 📊 Tableau de suivi d'avancement

| ID | Priorité | Sujet | Statut |
| :--- | :--- | :--- | :--- |
| **1** | 🚨 P1 | Limitation min date (Calendrier) | Fait |
| **2** | 🚨 P1 | Fix format date input Édition | Fait |
| **3** | 🛠️ P2 | Badge Statut sur TaskCard | Fait |
| **4** | 🛠️ P2 | Zone Statut sur TaskDetails | Fait |
| **5** | 🛠️ P2 | Titre barré + check si finalisée | Fait |
| **6** | 🛠️ P2 | Checkbox cliquable sur la carte | Fait |
| **7** | 🎨 P3 | Harmonisation des couleurs (Low/Med/High) | Fait |
| **8** | 🎨 P3 | Logique de filtrage globale (Boutons filtres)| ⏳ En attente |

Voici la mise à jour complète de ton résumé de sprint. Ce document est structuré pour refléter exactement l'avancement de ta journée et préparer proprement ton terrain pour ton prochain bloc de travail.

Comme tu l'as demandé, ce résumé reste au **format normal (standard)**.

---

## 📝 Récapitulatif de ton sprint du jour

* **Normalisation & JSDoc :** Nous avons documenté et structuré tes fonctions majeures selon les normes actuelles pour garantir la maintenabilité de ton code.
* **Refonte UX & Grand Format :** La modale principale a été agrandie (`max-w-7xl`, polices augmentées en `text-sm` et `text-xl`) pour un confort visuel maximal de type "Tableau de bord".
* **Création de la Super-Modale Catégories :** Conception d'une sous-modale isolée, bloquante (`z-60`, fond plus sombre) avec ses propres contrôles autonomes ("Annuler" / "Valider").
* **Dynamisation Réelle :** Remplacement des fausses données par tes vraies données du `localStorage`. Tu as brillamment adapté ton routeur `openDialog(type, data)` pour injecter dynamiquement le tableau contenant les identifiants, les noms (`name`) et les codes couleurs (`color`) des catégories de l'utilisateur.
* **Résolution des Écouteurs Imbriqués :** Tu as extrait proprement la logique du bouton CTA hors de l'écouteur `change`, évitant ainsi l'empilement anarchique de fonctions en mémoire.
* **Déblocage de la Portée du DOM (Bloc 9) :** L'ébauche de solution a fonctionné avec succès ! En inversant la condition pour vérifier le `type === "categorySelection"` **avant** de chercher le formulaire avec `getElementById`, le script s'exécute désormais au bon moment du cycle de vie. Les clics, l'extraction de la couleur et les logs de débogage (`console.log`) réagissent enfin et les données remontent correctement.

---

## 🔍 Le point de blocage actuel & Évolution UX

L'asynchronisme et la récupération en tâche de fond sont totalement maîtrisés, mais l'intégration visuelle finale sur la modale principale restait à peaufiner :

* **Problème d'empilement graphique :** L'ancien code injectait le nom textuel de la catégorie sans masquer le texte par défaut ni le bouton "Aucune", provoquant un chevauchement illisible (effet télescopage).
* **Piège du copier-coller dynamique :** Tes derniers tests de code comportaient des variables déclarées trop tardivement (`categoryBtn` utilisé avant son initialisation), des écouteurs dupliqués en bas de fichier, et une destruction physique du bouton déclencheur d'origine, rendant la réouverture impossible après une première réinitialisation.

---

## 💡 Objectif pour la prochaine session : Le Crash-Test global

Le cap est fixé, il faut maintenant finaliser le **Bloc 8** avec une logique centralisée et sécurisée pour valider le comportement en cascade.

### 🛠️ Les actions planifiées :

1. **Intégration de la Card Active :** Métamorphoser l'encadré en pointillés (`#category-display-zone`) lors de la résolution de la promesse. On passe sur une pilule épurée (fond blanc opaque à 100%, bordure et texte aux couleurs de la catégorie via `selectedCategory.color`) et un fond de zone ultra-léger.
2. **Délégation d'Événements Gérée :** Centraliser l'écoute sur le conteneur global pour capter le clic sur le bouton dynamique `"Changer ou enlever"` (`#reset-category-btn`) afin de nettoyer le `data-selected-category-id` et restaurer proprement le HTML initial sans casser les écouteurs.
3. **Validation du Submit final :** Lancer le cycle complet de bout en bout (Filtre $\rightarrow$ Sous-modale $\rightarrow$ Sélection $\rightarrow$ Rendu de la Card $\rightarrow$ Soumission finale) et valider que l'objet récolté par le formulaire contient bien tous les critères accompagnés de la clé `category_id`.


Voici la liste des prochaines tâches, découpée de manière très simple et explicite, étape par étape, pour ton prochain bloc de travail :

### 🚀 Tâche 1 : Préparer le terrain dans le HTML de départ

* **Où :** Dans ton fichier ou ta fonction qui dessine la modale principale (`renderCriteriaFilter`).
* **Quoi faire :** Trouve la balise `div` qui a les pointillés (`border-dashed`) à droite.
* **Action :** Ajoute-lui l'identifiant exact `id="category-display-zone"`.
* **Pourquoi :** Sans cet ID, le JavaScript de la Tâche 2 ne pourra pas trouver la zone pour la transformer.

### 💻 Tâche 2 : Intégrer le code unifié du Bloc 8

* **Où :** Dans ton script JavaScript, au niveau du **Bloc 8**.
* **Quoi faire :** Remplace tout ton bloc 8 actuel par la version propre et nettoyée que l'on a structurée ensemble.
* **Action :** Ce code va centraliser la gestion du bouton de sélection et du bouton de nettoyage au même endroit, sous la condition `type === "criteriaFilter"`.

### 🧪 Tâche 3 : Le Crash-Test global (Validation finale)

Ouvre ton application dans le navigateur et réalise ce test précis dans l'ordre :

1. **Étape A :** Clique sur la zone interactive $\rightarrow$ La sous-modale des catégories doit s'ouvrir.
2. **Étape B :** Choisis une catégorie et clique sur **Valider** $\rightarrow$ La sous-modale doit se fermer, et la **Card Active** épurée doit apparaître avec la bonne couleur de texte et de bordure.
3. **Étape C :** Clique sur le bouton `"Changer ou enlever"` $\rightarrow$ La zone doit instantanément se remettre à zéro et afficher à nouveau le texte *"Sélectionner une catégorie..."*.
4. **Étape D :** Sélectionne à nouveau une catégorie, coche quelques radios (statut, priorité), puis clique sur le bouton **Appliquer** du formulaire complet $\rightarrow$ Regarde ta console pour vérifier que l'objet final envoyé contient bien tes filtres ET la clé `"category_id"`.

Une fois ces trois tâches validées, ta cascade de modales sera officiellement terminée et 100% opérationnelle !



C'est une excellente intuition. Attendre avant d'ajouter le code et d'abord **visualiser le plan de validation des filtres** est la meilleure chose à faire. Si tu injectes du code alors que la logique globale des critères n'est pas claire dans ta tête, tu risques de t'emmêler les pinceaux.

Voici les **4 étapes simples** pour comprendre comment ton application va valider et appliquer l'ensemble des filtres (Statut, Priorité, et la fameuse Catégorie).

---

### 📥 Étape 1 : La Collecte (Le ramassage des données)

Quand tu cliques sur le gros bouton "Appliquer les filtres" tout en bas, le formulaire se réveille. JavaScript fait le tour du propriétaire :

* Il regarde quel bouton radio est coché pour le **Statut** (ex: "En cours").
* Il regarde quel bouton radio est coché pour la **Priorité** (ex: "Haute").
* Il regarde l'identifiant de la **Catégorie** que l'on a sauvegardé sur le bouton (ex: `"cat-1"`).

### 📦 Étape 2 : Le Paquet (La création de l'objet)

JavaScript rassemble toutes ces informations dans un seul petit objet propre. Cet objet ressemble à ça en tâche de fond :

```javascript
{
    status: "in-progress",
    priority: "high",
    category_id: "cat-1"
}

```

### 🚪 Étape 3 : La Fermeture & La Transmission

La modale se ferme proprement (`closeDialog`). L'objet contenant tous tes critères est envoyé à ta fonction principale qui gère l'affichage de ta liste de tâches.

### ⚙️ Étape 4 : Le Rendu (Le filtrage réel)

Ton script principal prend cet objet et trie tes tâches :

* *"Est-ce que cette tâche est 'En cours' ? Oui."*
* *"Est-ce qu'elle est en priorité 'Haute' ? Oui."*
* *"Est-ce qu'elle appartient à la catégorie 'cat-1' ? Oui."*

Si une tâche remplit tous les critères, elle reste à l'écran. Sinon, elle est masquée.

---
