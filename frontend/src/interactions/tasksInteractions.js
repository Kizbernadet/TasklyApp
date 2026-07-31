/* ==========================================================================
   MODULE : TASKS INTERACTIONS
   Centralise tous les états, requêtes API et écouteurs d'événements des tâches
   ========================================================================== */

import { createTaskCard } from "../components/taskCard";
import { openDialog, httpDialogConfigs } from "../dialogRouter";
import { tryFetchCategories } from "./categoryInteractions";
import { sortTasksByDate, sortTasksByCriterion } from "../utils/utils";
import { API_URL } from "../config/api";


/**
 * =============================================
 * VARIABLES ET ÉTATS (STATE)
 * =============================================
 */

/** @type {string} Url absolue pour l'API des tâches */
const API_TASKS_ENDPOINT = `${API_URL}/tasks/`; 

/** * Le State Source (toujours propre, reçu du serveur)
 * @type {Array<Object>} 
 */
let tasksState = [];

/** * Le State Filtré (ce qui est réellement affiché après tri ou filtre)
 * @type {Array<Object>} 
 */
let tasksProperties = []; 

/** * Le State Filtré (ce qui est réellement affiché après tri ou filtre)
 * @type {Array<Object>} 
 */
let filteredTasks = [];

/** * Le State des catégories (reçu du serveur et synchronisé en local)
 * @type {Array<Object>} 
 */
let categoriesState = JSON.parse(localStorage.getItem("tasks_categories")) || [];

/** * Le State Filtré (ce qui est réellement affiché après tri ou filtre)
 * @type {Array<Object>} 
 */
let filteredcategories = [];


function initializeTasks(fetchedData) {
    tasksState = fetchedData;
    
    if (tasksState.length > 0) {
        tasksProperties = Object.keys(tasksState[0]);
    } else {
        tasksProperties = [ 'title', 'status', 'priority', 'deadline', 'category_id','created_at',  'updated_at' ]; 
    }

    filteredTasks = [...tasksState];
}

/**
 * Affiche un indicateur visuel de chargement (spinner) dans le conteneur des tâches.
 */
export function displayLoadingState() {
    const container = document.getElementById('tasksContainer');
    if (!container) return;

    container.innerHTML = `
        <div class="flex flex-col items-center justify-center grow py-12 gap-y-3">
            <span class="loading loading-spinner loading-md text-accent"></span>
            <p class="text-xs font-semibold text-gray-400">Chargement de vos tâches...</p>
        </div>
    `;
}


/* =============================================
   CRUD SUR LES TACHES
   ============================================= */

/**
 * 1. ACTION DE LECTURE (READ)
 */
export async function tryFetchTasks() {
    displayLoadingState();

    try {
        const response = await fetch(API_TASKS_ENDPOINT, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }, 
            credentials: 'include'
        });

        const status = response.status; 

        if (status === 401 || status === 403) {
            const config = httpDialogConfigs.sessionExpired;
            const hasConfirmed = await openDialog(config.type, config.title, config.message);
            if (hasConfirmed) window.location.href = "/login"; 
            return;
        }

        if (status === 200) {
            const data = await response.json();
            tasksState = data;         
            initializeTasks( tasksState)
            localStorage.setItem("tasks", JSON.stringify(data));
            displayTasksList();        
            return;
        }

        const errorConfig = httpDialogConfigs[status] || httpDialogConfigs.default;
        await openDialog(errorConfig.type, errorConfig.title, errorConfig.message);

    } catch(error) {
        console.error("Error :", error.message);
        const config = httpDialogConfigs.default;
        openDialog(config.type, config.title, config.message);
    }
}

/**
 * 2. ACTION DE CRÉATION (POST)
 */
export async function tryCreateTask(newTaskFields) {
    try {
        const response = await fetch(API_TASKS_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(newTaskFields)
        });

        const status = response.status;

        if (status === 401 || status === 403) {
            const config = httpDialogConfigs.sessionExpired;
            const hasConfirmed = await openDialog(config.type, config.title, config.message);
            if (hasConfirmed) window.location.href = "/login";
            return false;
        }

        if (status === 200 || status === 201) {
            return true;
        }

        const errorConfig = httpDialogConfigs[status] || httpDialogConfigs.default;
        await openDialog(errorConfig.type, errorConfig.title, errorConfig.message);
        return false;

    } catch (error) {
        console.error("Erreur réseau lors de la création :", error.message);
        const config = httpDialogConfigs.default;
        await openDialog(config.type, config.title, config.message);
        return false;
    }
}

/**
 * 3. ACTION DE MODIFICATION (PATCH)
 */
export async function tryUpdateTask(taskId, updatedFields) {

    console.log(`${taskId} | ${updatedFields}`)
    try {
        const response = await fetch(`${API_TASKS_ENDPOINT}${taskId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(updatedFields)
        });

        const status = response.status;

        if (status === 401 || status === 403) {
            const config = httpDialogConfigs.sessionExpired;
            const hasConfirmed = await openDialog(config.type, config.title, config.message);
            if (hasConfirmed) window.location.href = "/login";
            return false;
        }

        if (status === 200 || status === 204) {
            return true; 
        }
        
        const errorConfig = httpDialogConfigs[status] || httpDialogConfigs.default;
        await openDialog(errorConfig.type, errorConfig.title, errorConfig.message);
        return false;

    } catch (error) {
        console.error("Erreur réseau lors de la mise à jour :", error.message);
        const config = httpDialogConfigs.default;
        await openDialog(config.type, config.title, config.message);
        return false;
    }
}

/**
 * 4. ACTION DE SUPPRESSION (DELETE)
 */
export async function tryDeleteTask(taskId) {
    try {
        const response = await fetch(`${API_TASKS_ENDPOINT}${taskId}`, {
            method: 'DELETE', 
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include'
        }); 

        const status = response.status;

        if (status === 401 || status === 403) {
            const config = httpDialogConfigs.sessionExpired;
            const hasConfirmed = await openDialog(config.type, config.title, config.message);
            if (hasConfirmed) window.location.href = "/login";
            return false;
        }

        if (status === 200 || status === 204) {
            return true; 
        }

        const errorConfig = httpDialogConfigs[status] || httpDialogConfigs.default;
        await openDialog(errorConfig.type, errorConfig.title, errorConfig.message);
        return false;
    } catch(error) {
        console.error("Erreur réseau lors de la suppression :", error.message);
        const config = httpDialogConfigs.default;
        await openDialog(config.type, config.title, config.message);
        return false;
    }
}


/* =============================================
   RENDU VISUEL (DOM)
   ============================================= */

function displayTasksList() {
    const container = document.getElementById('tasksContainer');
    if (!container) return;

    container.innerHTML = "";

    if (filteredTasks.length === 0) {
        container.innerHTML = `
            <div class="flex flex-col items-center justify-center grow py-12 px-4 text-center animate-fadeIn">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-gray-300 mb-2">
                    <rect width="18" height="18" x="3" y="3" rx="2" />
                    <path d="M9 17h6" />
                    <path d="M9 12h6" />
                    <path d="M9 7h6" />
                </svg>
                <h3 class="text-sm font-bold text-gray-700">C'est bien calme ici...</h3>
                <p class="text-xs text-gray-400 mt-1 max-w-xs font-medium">Vous n'avez pas encore de tâches planifiées. Cliquez sur le bouton ci-dessus pour commencer !</p>
            </div>
        `;
        return;
    }

    filteredTasks.forEach(task => {
        const cardElement = createTaskCard(task);
        container.appendChild(cardElement);
    });
}

/* =============================================
   ÉCOUTEURS D'ÉVÉNEMENTS (INITIALISATION)
   ============================================= */

export function initTasksEvents() {
    // Amorce unilatérale des données de la vue
    console.log("[CHARGEMENT DES TACHES]")
    tryFetchTasks();

    

    // 🟢 BOUTON GLOBAL : Ajouter une nouvelle tâche
    const btnOpenCreate = document.getElementById('btn-open-create-task');
    if (btnOpenCreate) {
        btnOpenCreate.addEventListener('click', async () => {
            // Récupère la version à jour (Serveur ou LocalStorage via fallback)
            const categories = await tryFetchCategories();
            console.log('[categories synchronisées pour formulaire]', categories);

            const result = await openDialog("taskCreateForm"); 
            
            if (result) {
                const isCreated = await tryCreateTask(result);
                if (isCreated) {
                    tryFetchTasks(); 
                    await openDialog("success", "Tâche créée", "Votre nouvelle tâche a bien été enregistrée.");
                }
            }
        });
    }

    // 🟡 BOUTONS GLOBAUX : Tri & Filtrage
    const sortingFilter = document.getElementById("sorting-filter"); 
    const criteriaFilter = document.getElementById("criteria-filter"); 
    let filterState = "";

    const filtersContainer = document.querySelector('.filters');
    if (filtersContainer) {
        filtersContainer.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;
            
            if (btn.textContent.includes('Trier')) {
                console.log("Action : Clic sur Trier");
                console.log("[TACHES NON FILTREES ]", tasksState); 
                filterState = !filterState;
                sortingFilter.setAttribute("data-filter-state", filterState.toString());

                if(filterState){
                    sortingFilter.classList.remove("filter-disabled");
                    sortingFilter.classList.add("filter-enabled");

                    filteredTasks = sortTasksByDate(tasksState); 
                    console.log("[TACHES FILTREES ]", filteredTasks); 
                }
                else{
                    sortingFilter.classList.remove("filter-enabled");
                    sortingFilter.classList.add("filter-disabled");

                    filteredTasks = tasksState; 
                    console.log("[FILTRE DESACTIVE]", filteredTasks)
                }

                // Gestion de la pop-up d'erreur au cas où le tri a échoué (tableau vide)
                if (filteredTasks.length === 0 && tasksState.length > 0) {
                    openDialog("error", "Erreur", "Impossible de trier vos tâches.");
                    return; 
                }

                console.log("[ FILTER STATE ]", filterState); 

                let orden = filterState ? "la plus récente en la plus ancienne" : "la plus ancienne à la plus récente";
                let dialogMessage = `Vos tâches seront désormais affichées de ${orden}`;
                let dialogTitle = "Ordre d'affichage des tâches";
                let dialogType = "success";

                openDialog(`${dialogType}`, `${dialogTitle}`, `${dialogMessage}`);

            } else if (btn.textContent.includes('Filtrer')) {
                console.log("Action : Clic sur Filtrer");
                
                console.log("[ TASKS NON FILTRES ]", tasksState); 
                //console.log("[ CRITERIAS ]", tasksProperties); 
                //console.log("[ TASKS FILTRES ]", filteredTasks); 
                console.log("[ CATEGORIES ]", categoriesState); 
                console.log("[OUVERTURE DE CRITERIA DIALOG]")
                openDialog("criteriaFilter"); 
            }
        });
    }

    // 🔴 DÉLÉGATION DES ACTIONS DIRECTES SUR LES CARTES
    const container = document.getElementById('tasksContainer');
    if (!container) return;

    container.addEventListener('click', async (e) => {
        const card = e.target.closest('.taskCard');
        if (!card) return;
        
        const taskId = parseInt(card.getAttribute('data-id'), 10);

        if (e.target.closest('.btn-delete')) {
            const hasConfirmed = await openDialog(
                "confirmDelete", 
                "Supprimer la tâche ?", 
                `Êtes-vous sûr de vouloir supprimer définitivement la tâche n°${taskId} ?`
            );

            if (hasConfirmed) {
                const isDeleted = await tryDeleteTask(taskId); 
                if (isDeleted) {
                    tryFetchTasks(); 
                    await openDialog("success", "Tâche supprimée", "La tâche a été retirée avec succès.");
                }
            }
        }

        if (e.target.closest('.btn-edit')) {
            const clickedTask = tasksState.find(task => task.id === taskId);
            console.log("[TACHE CLIQUE] : ", clickedTask)
            if (!clickedTask) return;

            // CORRECTIF ICI : On passe l'id en 4ème argument, et des chaînes claires avant
            const updatedFields = await openDialog(
                "taskEditForm", 
                "Modifier la tâche", 
                `Modification de la tâche n°${taskId}`, 
                clickedTask.id
            );
            
            if (updatedFields) {
                const isSaved = await tryUpdateTask(taskId, updatedFields);
                if (isSaved) {
                    tryFetchTasks(); 
                    await openDialog("success", "Tâche Mise à Jour", "Les modifications ont été enregistrées avec succès.");
                }
            }
        }

        if (e.target.closest('.btn-detail')) {
            const clickedTask = tasksState.find(task => task.id === taskId);
            if (clickedTask) {
                await openDialog("taskDetails", clickedTask);
            }
        }
    });

    container.addEventListener('change', async (e) => {
        console.log("[TENTATIVE DE CHANGEMENT TACHE]")
        if (e.target.classList.contains('task-status-checkbox')) {
            const card = e.target.closest('.taskCard');
            const taskId = parseInt(card.getAttribute('data-id'), 10);
            let taskData = tasksState.find(task => task.id === taskId)

            console.log("[ETAT ACTUEL] : ", taskData)
            const isChecked = e.target.checked ? "completed" : "pending";

            console.log("[NOUVEL ETAT] : ", taskData)

            // DialogInformations
            let dialogMessage = ""; 
            let dialogTitle = ""; 
            let dialogType = "";
    

            console.log(`"[TENTATIVE DE CHANGEMENT TACHE]" ${taskId}`)
            const isSaved = await tryUpdateTask(taskId, { status: isChecked });
            
            if (isChecked === "completed"){
                dialogMessage = `Bravo, la tâche n°${taskId} est accomplie.`;
                dialogTitle = "Tache Terminée !";
                dialogType = "success"
            }
            else if(isChecked === "pending"){
                dialogMessage = `la tâche n°${taskId} n'est accomplie.`
                dialogTitle = "Tache Non Terminée !"
                dialogType = "error"
            }

            console.log(`"[ETAT DU CHANGEMENT TACHE]" ${isSaved}`)

            if (isSaved && isChecked) {
                await openDialog(`${dialogType}`, `${dialogTitle}`, `${dialogMessage}`);

                console.log("[CHARGEMENT DES NOUVELLES TACHES]");
                tryFetchTasks();

                console.log("[FINALISATION ....]");
            }
        }
    });
}