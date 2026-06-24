/**
 * ============================================================
 * INTERACTIONS/TASKINTERACTIONS.JS - Logique Métier & Événements (CRUD)
 * Rôle : Gérer les données en mémoire et lier les écouteurs d'événements.
 * N.B. : Ce fichier prend vie uniquement APRÈS l'injection du HTML de la vue.
 * ============================================================
 */

// 1. IMPORTS
// (Importe ici ton composant de carte unitaire pour générer le HTML de chaque tâche)


// 2. STATE (L'état de la vue)
// (Déclare ici ton tableau de données global ou tes variables de filtres actifs)


/**
 * Fonction de rendu de la liste
 * Rôle : Parcourir le State (les données) pour mettre à jour la zone dynamique du DOM
 */
function displayTasksList() {
    // 1. Cibler le conteneur de la liste (ex: #tasks-list)
    
    // 2. Sécurité : Si le conteneur n'est pas dans le DOM, couper la fonction

    // 3. Vider le contenu précédent du conteneur

    // 4. Boucler sur le tableau de données, appliquer le composant visuel et injecter le résultat
}


/**
 * Point d'entrée principal des interactions
 * Rôle : Poser les écouteurs d'événements sur les éléments injectés par le Routeur
 */
export function initTasksEvents() {
    // --- ÉTAPE INITIALE ---
    // Lancer un premier affichage pour charger les données existantes au clic sur l'onglet
    displayTasksList();


    // --- SÉLECTEURS DU DOM ---
    // Cibler les éléments requis (le bouton d'ajout, le champ texte, le conteneur parent pour la délégation)
    

    // --- SÉCURITÉ ---
    // S'assurer que les éléments indispensables existent avant de poser les écouteurs


    // --- ÉVÉNEMENT 1 : CRÉATION (C) ---
    // Écouter le déclencheur d'ajout d'une tâche
    // Logique à coder : Récupérer la valeur -> Valider -> Pousser dans le State -> Actualiser la liste -> Vider le champ


    // --- ÉVÉNEMENT 2 : MISE À JOUR & SUPPRESSION (U / D) ---
    // Écouter le conteneur parent (Délégation d'événements)
    // Logique à coder : Intercepter le clic -> Identifier si c'est un bouton "Supprimer" ou une Checkbox -> Récupérer l'ID de la tâche -> Modifier le State -> Actualiser la liste


    // --- ÉVÉNEMENT 3 : FILTRES ---
    // Écouter la zone des boutons de filtres (Optionnel)
    // Logique à coder : Changer le filtre actif -> Actualiser la liste en filtrant le tableau
}