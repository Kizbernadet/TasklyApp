/* ==========================================================================
   MODULE : CATEGORY INTERACTIONS
   Centralise tous les états, requêtes API et écouteurs d'événements des catégories
   ========================================================================== */

import { openDialog, httpDialogConfigs } from "../dialogRouter";
import { API_URL } from "../config/api";

/**
 * =============================================
 * VARIABLES ET ÉTATS (STATE)
 * =============================================
 */

const API_CATEGORIES_ENDPOINT = `${API_URL}/categories`;


/** * Le State des catégories (reçu du serveur et synchronisé en local)
 * @type {Array<Object>} 
 */
let categoriesState = JSON.parse(localStorage.getItem("tasks_categories")) || [];



/**
 * ==============================================================================================================
 * CRUD SUR LES CATEGORIES (DEBUT)
 * ==============================================================================================================
 */

/**
 * ACTION DE LECTURE DES CATÉGORIES (READ)
 * Récupère toutes les catégories de l'utilisateur connecté.
 * @returns {Promise<Array<Object>>} Un tableau contenant les catégories (vide si erreur).
 */
export async function tryFetchCategories() {
    try {
        const response = await fetch(API_CATEGORIES_ENDPOINT, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }, 
            credentials: 'include'
        });

        if (response.status === 200) {
            const data = await response.json();
            categoriesState = data; 
            localStorage.setItem("tasks_categories", JSON.stringify(data)); // Remplacement du cache local
            return data;
        }
        
        return categoriesState; // Fallback sur le cache local si code différent de 200
    } catch (error) {
        console.error("Erreur lors de la récupération des catégories :", error.message);
        return categoriesState; // Récupération en mode dégradé depuis le localStorage
    }
}

/**
 * Tente de créer une catégorie côté serveur après avoir vérifié qu'elle n'existe pas en local.
 * La vérification ignore totalement la casse (ex: "Travail" === "travail").
 * @param {Object} categoryData - Les données de la catégorie à valider/créer.
 * @param {string} categoryData.name - Le nom de la catégorie.
 * @param {string} [categoryData.color] - La couleur au format hexadécimal.
 * @returns {Promise<Object>} L'objet complet de la catégorie créée par le serveur.
 * @throws {Error} Si le nom est un doublon dans categoriesState ou en cas de crash réseau.
 */
/**
 * Tente de créer une catégorie côté serveur après vérification anti-doublon locale.
 * @param {Object} categoryData - Les données de la catégorie à valider/créer.
 */
export async function tryCreateCategory(categoryData) {
    console.log("[FETCH] - categoryData", categoryData);
    
    const cleanedName = categoryData.name ? categoryData.name.trim() : "";

    // Sécurité stricte basée sur l'état synchronisé du localStorage
    const isDuplicate = categoriesState.some(cat => 
        cat.name.trim().toLowerCase() === cleanedName.toLowerCase()
    );

    if (isDuplicate) {
        throw new Error("Tu as déjà créé une catégorie avec ce nom-là !");
    }

    try {
        const response = await fetch(API_CATEGORIES_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: cleanedName,
                color: categoryData.color || "#fff" 
            }),
            credentials: "include"
        });

        if (response.status === 201) {
            const data = await response.json();
            
            // Mise à jour de l'état local et du stockage persistant
            categoriesState.push(data);
            localStorage.setItem("tasks_categories", JSON.stringify(categoriesState));
            
            return data; 
        }

        const errorData = await response.json();
        throw new Error(errorData.message || "Impossible de créer la catégorie.");

    } catch (error) {
        console.error("Erreur dans tryCreateCategory (API) :", error.message);
        throw error; 
    }
}


/**
 * 3. ACTION DE MODIFICATION (PATCH)
 * Modifie les données d'une catégorie existante.
 * @param {number} categoryId - L'ID de la catégorie.
 * @param {Object} updatedFields - Les champs à modifier.
 * @returns {Promise<boolean>} True si succès, sinon false.
 */
async function tryUpdateCategory(categoryId, updatedFields) {
    try {
        // À compléter : fetch PATCH
    } catch (error) {
        console.error("Erreur réseau lors de la mise à jour :", error.message);
        return false;
    }
}



/**
 * 4. ACTION DE SUPPRESSION (DELETE)
 * Supprime définitivement une catégorie.
 * @param {number} categoryId - L'ID de la catégorie à effacer.
 * @returns {Promise<boolean>} True si succès, sinon false.
 */
async function tryDeleteTask(categoryId) {
    try {
        // À compléter : fetch DELETE
    } catch (error) {
        console.error("Erreur réseau lors de la suppression :", error.message);
        return false;
    }
}


/**
 * ==============================================================================================================
 * CRUD SUR LES CATEGORIES (FIN)
 * ==============================================================================================================
 */



/**
 * =============================================
 * RENDU VISUEL (DOM)
 * =============================================
 */

/**
 * Génère et injecte le rendu des catégories dans l'interface.
 * @returns {void} Modifie directement le DOM.
 */
function displayCategoriesList() {
    // À compléter : cibler le conteneur HTML et injecter la liste (avec tri/filtrage éventuel)
}


/**
 * =============================================
 * ÉCOUTEURS D'ÉVÉNEMENTS (INITIALISATION)
 * =============================================
 */

/**
 * Initialise l'ensemble des écouteurs d'événements liés aux catégories.
 */
export function initCategoryInteractions() {
    // Récupération et synchronisation immédiate des données dans le localStorage
    tryFetchCategories();

    const searchInput = document.getElementById('category-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            // À compléter : Logique de comparaison fouillant dans le localStorage via categoriesState
        });
    }

    const btnQuickAdd = document.getElementById('btn-quick-add-category');
    if (btnQuickAdd) {
        btnQuickAdd.addEventListener('click', async () => {
            // À compléter
        });
    }

    const container = document.getElementById('category-dropdown-panel'); 
    if (container) {
        container.addEventListener('click', async (e) => {
            // À compléter
        });
    }
}