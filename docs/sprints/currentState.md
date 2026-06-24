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

## Resume des dernières 
Je suis actuellement sur la gestion de la logique du filtre avec le bouton filtrer 
je suis sur l'ouverture de la criteriaFilter au niveau taskInteractions ligne 316

Ce que je pense est que l'on doit ouvrir la dialog la mettre en await attendre la selection des critères de filtres et leurs valeurs ensuite demander au user de confirmer avec un CTA  de confirmation puis ensuite effectuer le filtre cette render doit renvoyer les critères de filtres et leurs valeurs.

