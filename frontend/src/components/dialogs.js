/**
 * ==========================================================================
 * COMPONENTS/DIALOGS.JS - MOTEUR DE RENDU DES POPUPS
 * Rôle : Générer les structures HTML brutes des différentes fenêtres de dialogue.
 * N.B. : Ce fichier ne contient aucune logique comportementale, uniquement 
 * des templates de chaînes de caractères (Gabarits HTML).
 * ==========================================================================
 */

/** IMPORATIONS DES FONCTIONS USUELLES DEPUIS UTILS.JS */
import { 
    getPriorityConfig,  
    getStatusConfig, 
    formatTaskDeadline, 

} from "../utils/utils";

const CRITERIA_CONFIG = {
    title: {
        label: 'Titre (Nom)',
        options: {
            asc: { label: 'Nom (A-Z)', css: 'text-gray-700 bg-gray-50' },
            desc: { label: 'Nom (Z-A)', css: 'text-gray-700 bg-gray-50' }
        }
    },
    status: {
        label: 'Statut',
        options: {
            pending: { label: 'En cours', css: 'text-blue-600 bg-blue-50/50' },
            completed: { label: 'Terminée', css: 'text-purple-600 bg-purple-50/50' }
        }
    },
    priority: {
        label: 'Priorité',
        options: {
            low: { label: 'Basse', css: 'text-emerald-600 bg-emerald-50' },
            medium: { label: 'Moyenne', css: 'text-amber-600 bg-amber-50' },
            high: { label: 'Haute', css: 'text-rose-600 bg-rose-50' }
        }
    }, 
    deadline: {
        label: 'Date limite',
        options: {
            asc: { label: 'La plus proche d\'abord', css: 'text-amber-700 bg-amber-50/50' },
            desc: { label: 'La plus lointaine d\'abord', css: 'text-amber-700 bg-amber-50/50' }
        }
    },
    created_at: {
        label: 'Date de création',
        options: {
            desc: { label: 'Plus récent au plus ancien', css: 'text-gray-700 bg-gray-50' },
            asc: { label: 'Plus ancien au plus récent', css: 'text-gray-700 bg-gray-50' }
        }
    },
    updated_at: {
        label: 'Date de modification',
        options: {
            desc: { label: 'Dernière modif d\'abord', css: 'text-gray-700 bg-gray-50' },
            asc: { label: 'Ancienne modif d\'abord', css: 'text-gray-700 bg-gray-50' }
        }
    }, 
    category_id: {
        label: 'Catégorie',
        isCTA: true, // Une clé spéciale pour que ton moteur sache que c'est un bouton
        buttonText: 'Sélectionner une catégorie...',
        currentSelection: 'Aucune' // Permettra d'afficher la catégorie active plus tard
    }
};


/**
 * Génère le code HTML d'une PopUp de type Succès (Confirmation verte).
 * @param {string} title - Le titre de la modale.
 * @param {string} message - Le message de confirmation destiné à l'utilisateur.
 * @returns {string} Gabarit HTML brut.
 */
export function renderSuccessDialog(title, message) {
  return `
    <div class="fixed inset-0 bg-black/50 flex justify-center items-center z-50 animate-fadeIn" id="dialog-overlay">
        <div class="bg-white rounded-2xl p-6 w-11/12 max-w-md shadow-2xl border-t-8 border-green-500 text-center flex flex-col gap-y-4">
            <div class="text-green-500 flex justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            </div>
            <h2 class="text-xl font-bold text-gray-800">${title}</h2>
            <p class="text-gray-600 text-sm">${message}</p>
        </div>
    </div>
  `;
}


/**
 * Génère le code HTML d'une PopUp d'Avertissement (Alerte jaune/orange).
 * @param {string} title - Le titre de l'avertissement.
 * @param {string} message - Le message explicatif sur la nature du problème.
 * @returns {string} Gabarit HTML brut.
 */
export function renderWarningDialog(title, message) {
  return `
    <div class="fixed inset-0 bg-black/50 flex justify-center items-center z-50 animate-fadeIn" id="dialog-overlay">
        <div class="bg-white rounded-2xl p-6 w-11/12 max-w-md shadow-2xl border-t-8 border-yellow-500 text-center flex flex-col gap-y-4">
            <div class="text-yellow-500 flex justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            </div>
            <h2 class="text-xl font-bold text-gray-800">${title}</h2>
            <p class="text-gray-600 text-sm">${message}</p>
            <button id="dialog-confirm-btn" class="btn btn-warning w-full text-white rounded-xl mt-2">D'accord</button>
        </div>
    </div>
  `;
}

/**
 * Génère le code HTML d'une PopUp d'Erreur (Alerte critique rouge).
 * @param {string} title - Le titre de l'erreur.
 * @param {string} message - Le détail de l'anomalie ou du rejet serveur.
 * @returns {string} Gabarit HTML brut.
 */
export function renderErrorDialog(title, message) {
  return `
    <div class="fixed inset-0 bg-black/50 flex justify-center items-center z-50 animate-fadeIn" id="dialog-overlay">
        <div class="bg-white rounded-2xl p-6 w-11/12 max-w-md shadow-2xl border-t-8 border-red-600 text-center flex flex-col gap-y-4">
            <div class="text-red-600 flex justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>
            </div>
            <h2 class="text-xl font-bold text-gray-800">${title}</h2>
            <p class="text-gray-600 text-sm">${message}</p>
            <button id="dialog-retry-btn" class="btn btn-error w-full text-white rounded-xl mt-2">Réessayer</button>
        </div>
    </div>
  `;
}



/**
 * Génère le code HTML d'une PopUp d'Authentification (Expiration de session).
 * @param {string} title - Le titre de la notification d'accès.
 * @param {string} message - L'explication invitant l'utilisateur à s'authentifier à nouveau.
 * @returns {string} Gabarit HTML brut.
 */
export function renderAuthRedirectDialog(title, message) {
  return `
    <div class="fixed inset-0 bg-black/50 flex justify-center items-center z-50 animate-fadeIn" id="dialog-overlay">
        <div class="bg-white rounded-2xl p-6 w-11/12 max-w-md shadow-2xl border-t-8 border-warning text-center flex flex-col gap-y-4">
            <div class="text-warning flex justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <h2 class="text-xl font-bold text-gray-800">${title}</h2>
            <p class="text-gray-600 text-sm">${message}</p>
            <button id="dialog-auth-btn" class="btn btn-primary bg-warning hover:bg-warning border-none w-full text-white rounded-xl mt-2 font-semibold">Me reconnecter</button>
        </div>
    </div>
  `;
}

/**
 * Génère le code HTML d'une PopUp de confirmation de suppression (Action destructrice).
 * @param {string} title - Le titre de la confirmation.
 * @param {string} message - La mise en garde sur le caractère irréversible de l'action.
 * @returns {string} Gabarit HTML brut.
 */
export function renderDeleteConfirmDialog(title, message) {
  return `
    <div class="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 animate-fadeIn" id="dialog-overlay">
        <div class="bg-white rounded-2xl p-6 w-11/12 max-w-md shadow-2xl border-t-8 border-red-500 text-center flex flex-col gap-y-4">
            <div class="text-red-500 flex justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
            </div>
            <h2 class="text-xl font-bold text-gray-800">${title}</h2>
            <p class="text-gray-600 text-sm">${message}</p>
            <div class="flex gap-x-3 mt-2">
                <button id="dialog-cancel-btn" class="btn btn-ghost border border-gray-300 w-1/2 rounded-xl text-gray-500">Annuler</button>
                <button id="dialog-confirm-delete-btn" class="btn btn-error w-1/2 text-white rounded-xl font-semibold">Supprimer</button>
            </div>
        </div>
    </div>
  `;
}

/**
 * Génère le code HTML d'une PopUp de confirmation d'édition.
 * @param {string} title - Le titre du dialogue.
 * @param {string} message - Le texte d'accompagnement avant l'accès au formulaire.
 * @returns {string} Gabarit HTML brut.
 */
export function renderEditConfirmDialog(title, message) {
  return `
    <div class="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 animate-fadeIn" id="dialog-overlay">
        <div class="bg-white rounded-2xl p-6 w-11/12 max-w-md shadow-2xl border-t-8 border-yellow-500 text-center flex flex-col gap-y-4">
            <div class="text-yellow-500 flex justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            </div>
            <h2 class="text-xl font-bold text-gray-800">${title}</h2>
            <p class="text-gray-600 text-sm">${message}</p>
            <div class="flex gap-x-3 mt-2">
                <button id="dialog-cancel-btn" class="btn btn-ghost border border-gray-300 w-1/2 rounded-xl text-gray-500">Pas maintenant</button>
                <button id="dialog-confirm-edit-btn" class="btn btn-warning w-1/2 text-white rounded-xl font-semibold">Ouvrir l'éditeur</button>
            </div>
        </div>
    </div>
  `;
}

/**
 * Génère le code HTML affichant les détails complets d'une tâche existante.
 * @param {Object} task - L'objet de données de la tâche à afficher.
 */
export function renderTaskDetailsDialog(task) {

    const priorityInfo = getPriorityConfig(task.priority);
    const formattedDeadline = formatTaskDeadline(task.deadline);

    const categoryName = task.category ? task.category.name : "Général";
    const categoryColor = task.category ? task.category.color : "#9CA3AF";

    return `
        <div class="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 animate-fadeIn" id="dialog-overlay">
            <div class="bg-white rounded-2xl p-6 w-11/12 max-w-md shadow-2xl border-t-8 border-accent flex flex-col gap-y-4 text-left">
                <div class="flex justify-between items-start gap-x-2">
                    <h2 class="text-xl font-bold text-gray-800">${task.title}</h2>
                    <span class="badge text-white text-xs font-semibold uppercase px-2.5 py-1 rounded-md shadow-sm" style="background-color: ${categoryColor}">
                        ${categoryName}
                    </span>
                </div>
                <hr class="border-gray-100" />
                <div class="flex flex-col gap-y-1">
                    <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Description</span>
                    <p class="text-gray-600 text-sm bg-gray-50 p-3 rounded-xl min-h-[60px] whitespace-pre-line">${task.description || "Aucune description."}</p>
                </div>
                <div class="grid grid-cols-2 gap-3 text-xs mt-1">
                    <div class="flex flex-col gap-y-0.5 bg-gray-50/50 p-2 rounded-lg">
                        <span class="text-[10px] font-bold text-gray-400 uppercase">Échéance</span>
                        <span class="text-gray-700 font-medium">${formattedDeadline}</span>
                    </div>
                    <div class="flex flex-col gap-y-0.5 bg-gray-50/50 p-2 rounded-lg">
                        <span class="text-[10px] font-bold text-gray-400 uppercase">Priorité</span>
                        <span class="text-gray-700 font-medium capitalize">${priorityInfo.label}</span>
                    </div>
                </div>
                <button id="dialog-close-details-btn" class="btn btn-accent w-full text-white rounded-xl mt-2">Fermer</button>
            </div>
        </div>
    `;
}

/**
 * Génère le formulaire d'édition des propriétés d'une tâche.
 * @param {string} title - Le titre de la modale d'édition.
 * @param {string} [message] - Description optionnelle ou consigne textuelle.
 * @returns {string} Gabarit HTML brut.
 */
export function renderEditFormDialog(title, message, taskData = null) {
  // 1. Préparation des valeurs par défaut si taskData est absent
  const task = taskData || { 
      title: '', 
      description: '', 
      priority: 'medium', 
      deadline: '' 
  };

  console.log("[DONNES TACHES]", task)

  // Utilisation du format "YYYY-MM-DD" requis pour l'attribut value d'un input[type="date"]
  const inputDeadlineValue = formatTaskDeadline(task.deadline, true);

  // 2. Détermination de la classe CSS et du texte du trigger de priorité selon la valeur
  let priorityText = 'Moyenne';
  let priorityClass = 'text-amber-600 border-amber-300 focus:border-amber-400';

  if (task.priority === 'low') {
      priorityText = 'Basse';
      priorityClass = 'text-emerald-600 border-emerald-300 focus:border-emerald-400';
  } else if (task.priority === 'high') {
      priorityText = 'Haute';
      priorityClass = 'text-rose-600 border-rose-300 focus:border-rose-400';
  }

  // 3. Retour du template HTML avec les valeurs injectées
  return `
    <div class="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 animate-fadeIn" id="dialog-overlay">
        <div class="bg-white rounded-2xl p-6 w-11/12 max-w-md shadow-2xl text-left">
            <h2 class="text-xl font-bold text-gray-800 mb-4">${title || 'Modifier la tâche'}</h2>
            ${message ? `<p class="text-xs text-gray-500 mb-3">${message}</p>` : ''}
            <form id="edit-task-form" class="flex flex-col gap-y-4">
                <input type="text" id="edit-title" class="input input-bordered w-full h-11 rounded-2xl focus:outline-warning bg-gray-50/50 font-medium" value="${task.title}" required placeholder="Titre" />
                <textarea id="edit-description" class="textarea textarea-bordered w-full rounded-2xl h-20 focus:outline-warning bg-gray-50/50 resize-none" placeholder="Description">${task.description}</textarea>
                
                <div class="grid grid-cols-2 gap-4">
                    <div class="form-control">
                        <div class="dropdown w-full">
                            <div tabindex="0" role="button" id="edit-priority-trigger" class="select select-bordered w-full h-11 rounded-2xl bg-gray-50/50 font-medium ${priorityClass} flex items-center justify-between px-4">
                                <span id="edit-priority-current-text">${priorityText}</span>
                            </div>
                            <input type="hidden" id="edit-priority" value="${task.priority}">
                            <ul tabindex="0" class="dropdown-content menu p-2 shadow-lg bg-white rounded-xl w-full z-[1] mt-1 gap-1">
                                <li onclick="selectPriority('low', 'Basse', 'text-emerald-600 border-emerald-300 focus:border-emerald-400', 'edit')" class="p-1">
                                    <span class="flex items-center justify-center text-emerald-600 border border-emerald-600 rounded-lg p-2 font-medium bg-white hover:bg-emerald-600 hover:text-white transition-all duration-150 cursor-pointer">Basse</span>
                                </li>
                                <li onclick="selectPriority('medium', 'Moyenne', 'text-amber-600 border-amber-300 focus:border-amber-400', 'edit')" class="p-1">
                                    <span class="flex items-center justify-center text-amber-500 border border-amber-500 rounded-lg p-2 font-medium bg-white hover:bg-amber-500 hover:text-black transition-all duration-150 cursor-pointer">Moyenne</span>
                                </li>
                                <li onclick="selectPriority('high', 'Haute', 'text-rose-600 border-rose-300 focus:border-rose-400', 'edit')" class="p-1">
                                    <span class="flex items-center justify-center text-rose-600 border border-rose-600 rounded-lg p-2 font-medium bg-white hover:bg-rose-600 hover:text-white transition-all duration-150 cursor-pointer">Haute</span>
                                </li>
                            </ul>
                        </div>  
                    </div>
                    <div class="form-control">
                        <input type="date" id="edit-deadline" min="${new Date().toISOString().split('T')[0]}" class="input input-bordered h-11 rounded-2xl bg-gray-50/50 w-full" value="${inputDeadlineValue}" />
                    </div>
                </div>

                <div class="flex gap-x-3 mt-2">
                    <button type="button" id="dialog-cancel-btn" class="btn btn-ghost border w-1/2 rounded-xl text-gray-500">Annuler</button>
                    <button type="submit" id="dialog-submit-edit-btn" class="btn btn-warning w-1/2 text-white rounded-xl font-bold">Enregistrer</button>
                </div>
            </form>
        </div>
    </div>
  `;
}

/**
 * Génère le formulaire de création de tâche, intégrant le sticker et la recherche dynamique de catégories.
 * @param {string} title - Titre de la fenêtre de création.
 * @param {Array<Object>} [categories=[]] - Liste des catégories disponibles pour injection initiale.
 * @returns {string} Gabarit HTML brut.
 */
export function renderCreateFormDialog(title, categories = []) {
  return `
    <div class="fixed inset-0 bg-black/60 backdrop-blur-md flex justify-center items-center z-50 animate-fadeIn" id="dialog-overlay">
        <div class="bg-base-100 rounded-3xl p-8 w-11/12 max-w-xl shadow-2xl border border-gray-100 text-left flex flex-col gap-y-6">
            <div class="flex flex-col gap-y-1">
                <h2 class="text-xl font-black text-gray-800 tracking-tight">${title || 'Nouvelle tâche'}</h2>
            </div>
            <hr class="border-gray-100/80" />
            <form id="create-task-form" class="flex flex-col gap-y-4 text-sm">
                <div class="form-control w-full">
                    <label class="label pb-1"><span class="label-text font-bold text-gray-600 text-xs uppercase tracking-wider">Titre</span></label>
                    <input type="text" id="create-title" class="input input-bordered w-full h-11 rounded-2xl focus:outline-accent bg-gray-50/50 font-medium" required />
                </div>
                <div class="form-control w-full">
                    <label class="label pb-1"><span class="label-text font-bold text-gray-600 text-xs uppercase tracking-wider">Description</span></label>
                    <textarea id="create-description" class="textarea textarea-bordered w-full rounded-2xl h-20 focus:outline-accent bg-gray-50/50 resize-none"></textarea>
                </div>
                <div class="grid grid-cols-2 gap-4">
                    <div class="form-control">
                        <div class="dropdown w-full">
                            <div tabindex="0" role="button" id="create-priority-trigger" class="select select-bordered w-full h-11 rounded-2xl bg-gray-50/50 font-medium text-amber-600 border-amber-300 focus:border-amber-400 flex items-center justify-between px-4">
                                <span id="create-priority-current-text">Moyenne</span>
                            </div>
                            <input type="hidden" id="create-priority" value="medium">
                            <ul tabindex="0" class="dropdown-content menu p-2 shadow-lg bg-white rounded-xl w-full z-[1] mt-1 gap-1">
                                <li onclick="selectPriority('low', 'Basse', 'text-emerald-600 border-emerald-300 focus:border-emerald-400', 'create')" class="p-1">
                                    <span class="flex items-center justify-center text-emerald-600 border border-emerald-600 rounded-lg p-2 font-medium bg-white hover:bg-emerald-600 hover:text-white transition-all duration-150 cursor-pointer">Basse</span>
                                </li>
                                <li onclick="selectPriority('medium', 'Moyenne', 'text-amber-600 border-amber-300 focus:border-amber-400', 'create')" class="p-1">
                                    <span class="flex items-center justify-center text-amber-500 border border-amber-500 rounded-lg p-2 font-medium bg-white hover:bg-amber-500 hover:text-black transition-all duration-150 cursor-pointer">Moyenne</span>
                                </li>
                                <li onclick="selectPriority('high', 'Haute', 'text-rose-600 border-rose-300 focus:border-rose-400', 'create')" class="p-1">
                                    <span class="flex items-center justify-center text-rose-600 border border-rose-600 rounded-lg p-2 font-medium bg-white hover:bg-rose-600 hover:text-white transition-all duration-150 cursor-pointer">Haute</span>
                                </li>
                            </ul>
                        </div>  
                    </div>
                    <div class="form-control">
                        <input type="date" id="create-deadline" min="${new Date().toISOString().split('T')[0]}" class="input input-bordered h-11 rounded-2xl bg-gray-50/50 w-full" />
                    </div>
                </div>
                <div class="form-control w-full relative">
                    <label class="label pb-1"><span class="label-text font-bold text-gray-600 text-xs uppercase tracking-wider">Catégorie cible</span></label>
                    <input type="hidden" id="create-category-id" value="" />
                    <div class="relative w-full">
                        <input type="text" id="category-search-input" placeholder="Cliquez pour chercher..." class="input input-bordered w-full h-11 rounded-2xl focus:outline-accent bg-gray-50/50 font-medium pr-10" autocomplete="off" />
                        <div id="category-selected-sticker" class="hidden items-center justify-between w-full h-11 px-4 bg-gray-50 border border-gray-200 rounded-2xl">
                            <div class="flex items-center gap-x-2.5">
                                <span id="sticker-color-badge" class="w-3 h-3 rounded-full shadow-sm"></span>
                                <span id="sticker-name-text" class="font-bold text-gray-700"></span>
                            </div>
                            <button type="button" id="btn-remove-category-sticker" class="btn btn-ghost btn-xs btn-circle text-gray-400 hover:text-red-500">✕</button>
                        </div>
                    </div>
                    <div id="category-dropdown-panel" class="absolute left-0 right-0 top-[4.75rem] bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 p-3 max-h-64 overflow-y-auto hidden flex-col gap-y-2">
                        <ul id="category-results-list" class="flex flex-col gap-y-1">
                            <li class="category-item flex items-center justify-between p-2.5 hover:bg-gray-50 rounded-xl cursor-pointer" data-id="" data-name="Aucune catégorie">
                                <span class="font-bold text-gray-500">Aucune catégorie</span>
                                <input type="checkbox" class="category-checkbox checkbox checkbox-sm checkbox-accent rounded-md pointer-events-none" checked />
                            </li>
                            ${categories.map(cat => `
                                <li class="category-item flex items-center justify-between p-2.5 hover:bg-gray-50 rounded-xl cursor-pointer" data-id="${cat.id}" data-name="${cat.name}">
                                    <div class="flex items-center gap-x-2.5">
                                        <span class="w-2.5 h-2.5 rounded-full" style="background-color: ${cat.color || '#64748B'}"></span>
                                        <span class="font-medium text-gray-700">${cat.name}</span>
                                    </div>
                                    <input type="checkbox" class="category-checkbox checkbox checkbox-sm checkbox-accent rounded-md pointer-events-none" />
                                </li>
                            `).join('')}
                        </ul>
                        <div id="category-create-trigger" class="border-t border-gray-100 mt-1 pt-2 hidden">
                            <button type="button" id="btn-quick-add-category" class="w-full text-accent font-bold text-xs">Créer la catégorie "<span id="new-category-name-preview"></span>"</button>
                        </div>
                        <button type="button" id="btn-validate-category-cta" class="btn btn-sm btn-accent w-full text-white rounded-xl font-bold mt-1" disabled>Confirmer le choix</button>
                    </div>
                </div>
                <div class="flex gap-x-4 mt-2 h-12">
                    <button type="button" id="dialog-cancel-btn" class="btn btn-ghost border-2 border-gray-200 w-1/2 rounded-2xl text-gray-500 font-bold">Annuler</button>
                    <button type="submit" id="dialog-submit-create-btn" class="btn btn-accent w-1/2 text-white rounded-2xl font-bold">Créer la tâche</button>
                </div>
            </form>
        </div>
    </div>
  `;
}

/**
 * Génère le formulaire dédié à la création d'une nouvelle catégorie personnalisée.
 * @param {string} [defaultName=""] - Préremplissage initial pour le nom de la catégorie.
 * @returns {string} Gabarit HTML brut.
 */
export function renderCreateCategoryFormDialog(defaultName = "") {
  return `
    <div class="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 animate-fadeIn" id="dialog-overlay">
        <div class="bg-white rounded-2xl p-6 w-11/12 max-w-md shadow-2xl text-left flex flex-col gap-y-4">
            <h2 class="text-xl font-bold text-gray-800">Créer une catégorie</h2>
            <form id="create-category-form" class="flex flex-col gap-y-4">
                <div class="form-control">
                    <label class="label"><span class="label-text font-bold text-xs uppercase text-gray-500">Nom de la catégorie</span></label>
                    <input type="text" id="cat-create-name" class="input input-bordered w-full rounded-xl" value="${defaultName}" required />
                </div>
                <div class="form-control">
                    <label class="label"><span class="label-text font-bold text-xs uppercase text-gray-500">Couleur</span></label>
                    <input type="hidden" id="cat-create-color" value="#fff" />
                    <div class="flex gap-2 flex-wrap">
                        <button type="button" class="color-palette-btn w-8 h-8 rounded-full ring-2 ring-accent/40 scale-105" data-color="#fff" style="background-color: #fff"></button>
                        <button type="button" class="color-palette-btn w-8 h-8 rounded-full" data-color="#2563EB" style="background-color: #2563EB"></button>
                        <button type="button" class="color-palette-btn w-8 h-8 rounded-full" data-color="#10B981" style="background-color: #10B981"></button>
                        <button type="button" class="color-palette-btn w-8 h-8 rounded-full" data-color="#8B5CF6" style="background-color: #8B5CF6"></button>
                        <button type="button" class="color-palette-btn w-8 h-8 rounded-full" data-color="#EF4444" style="background-color: #EF4444"></button>
                        <button type="button" class="color-palette-btn w-8 h-8 rounded-full" data-color="#F59E0B" style="background-color: #F59E0B"></button>
                    </div>
                </div>
                <div class="flex gap-x-3 mt-2">
                    <button type="button" id="dialog-cat-cancel-btn" class="btn btn-ghost border w-1/2 rounded-xl">Annuler</button>
                    <button type="submit" class="btn btn-accent w-1/2 text-white rounded-xl">Créer</button>
                </div>
            </form>
        </div>
    </div>
  `;
}


/**
 * Logique globale partagée de sélection de priorité (utilisée par les déclencheurs en ligne).
 * Synchronise les valeurs sélectionnées à la fois pour le formulaire de création et d'édition.
 * @param {string} value - Valeur de la priorité ('low', 'medium', 'high').
 * @param {string} label - Libellé textuel associé ('Basse', 'Moyenne', 'Haute').
 * @param {string} colorClasses - Classes Tailwind à appliquer au bouton déclencheur principal.
 * @param {string} mode - Le scope ciblé ('create' ou 'edit').
 */
window.selectPriority = function(value, label, colorClasses, mode = 'create') {
    // On cible dynamiquement les inputs du bon formulaire (création ou édition)
    const hiddenInputId = `${mode}-priority`;
    const triggerId = `${mode}-priority-trigger`;
    const textId = `${mode}-priority-current-text`;

    const hiddenInput = document.getElementById(hiddenInputId);
    const trigger = document.getElementById(triggerId);
    const textSpan = document.getElementById(textId);

    if (hiddenInput) hiddenInput.value = value;
    if (textSpan) textSpan.innerText = label;
    if (trigger) {
        trigger.className = `select select-bordered w-full h-11 rounded-2xl bg-gray-50/50 font-medium flex items-center justify-between px-4 ${colorClasses}`;
    }
    
    // Ferme le dropdown proprement en lui enlevant le focus
    document.activeElement.blur();
};



/**
 * Génère le conteneur global (Modal/Dialog) pour l'interface de filtrage.
 * Version grand format avec polices et espacements agrandis.
 * * @param {string} contentHTML - Le contenu HTML de la grille à injecter dans le formulaire.
 * @returns {string} La chaîne HTML du conteneur de la modale.
 */
function renderCriteriaModalContainer(contentHTML) {
    return `
        <div class="fixed inset-0 bg-black/40 backdrop-blur-xs flex justify-center items-center z-50" id="filter-modal-overlay">
            <div class="bg-white rounded-3xl p-8 w-11/12 max-w-7xl h-auto flex flex-col gap-y-6 shadow-xl border-t-4 border-accent animate-fade-in" id="filter-dialog-container">
                
                <div class="flex flex-col gap-y-4">
                    <div class="flex justify-between items-center">
                        <h2 class="text-xl font-bold text-gray-800">Filtrer & Trier les tâches</h2>
                        <span class="text-xs bg-accent/10 text-accent font-bold uppercase px-3 py-1 rounded-md">Tableau de bord</span>
                    </div>
                    <hr class="border-gray-100" />
                    
                    <form id="criteria-filter-form" class="w-full">
                        ${contentHTML}
                    </form>
                </div>

                <div class="flex justify-end gap-x-4 pt-4 border-t border-gray-100">
                    <button type="button" id="criteria-cancel-btn" class="border border-gray-200 text-gray-500 rounded-xl px-6 py-2.5 text-sm font-bold hover:bg-error hover:text-white transition-all duration-200">
                        Annuler
                    </button>
                    <button type="submit" form="criteria-filter-form" id="criteria-submit-btn" class="bg-accent text-white rounded-xl px-8 py-2.5 text-sm font-bold shadow-sm hover:opacity-90 transition-all duration-200">
                        Appliquer
                    </button>
                </div>
            </div>
        </div>
    `;
}

/**
 * Génère l'affichage asymétrique des critères de filtrage et de tri sous forme de tableau de bord.
 * Aligne 6 critères classiques à gauche et le panneau de catégories (CTA) à droite.
 * * @throws {Error} Si CRITERIA_CONFIG ou la clé category_id est introuvable.
 * @returns {string} Le composant HTML complet injecté dans le conteneur principal.
 */
export function renderCriteriaFilter() {
    // 1. Extraction et rendu des 6 critères classiques (Titre, Statut, Priorité, Dates)
    const classicalCriteria = Object.entries(CRITERIA_CONFIG).filter(([_, c]) => !c.isCTA);
    
    const leftGridHTML = classicalCriteria.map(([propKey, criterion]) => {
        const optionsHTML = Object.entries(criterion.options).map(([optKey, optData]) => `
            <li class="criteria-item cursor-pointer flex items-center justify-between rounded-xl p-2.5 border border-gray-100 bg-white transition-all duration-200 ease-in-out hover:border-accent/40 group select-none" 
                data-property-key="${propKey}" 
                data-property-value="${optKey}">
                <div class="criteria-info flex justify-between items-center w-full px-1">
                    <span class="criteria-text text-sm font-medium text-gray-600 group-hover:text-gray-900 transition-colors">${optData.label}</span>
                    <input type="radio" name="property-choice-${propKey}" value="${optKey}" class="property-radio h-4 w-4 border-gray-300 text-accent focus:ring-accent transition-all duration-200" />
                </div>
            </li>
        `).join('');

        return `
            <div class="property-group flex flex-col gap-y-2 p-4 rounded-xl bg-gray-50/60 border border-gray-100/80" data-property-target="${propKey}">
                <div class="property-header text-[11px] font-bold text-gray-400 uppercase tracking-wider px-0.5">
                    ${criterion.label}
                </div>
                <ul class="property-options-list flex flex-col gap-y-1.5">
                    ${optionsHTML}
                </ul>
            </div>
        `;
    }).join('');

    // 2. Extraction du bloc Catégorie pour en faire un panneau vertical complet
    const categoryConfig = CRITERIA_CONFIG.category_id;
    const rightPanelHTML = `
        <div class="property-group flex flex-col justify-between p-5 rounded-xl bg-accent/5 border border-accent/20 h-full w-full" data-property-target="category_id">
            <div class="flex flex-col gap-y-2">
                <div class="property-header text-[11px] font-bold text-accent uppercase tracking-wider">
                    ${categoryConfig.label}
                </div>
                <p class="text-xs text-gray-500 leading-relaxed">
                    Associez un dossier ou un tag spécifique à votre recherche pour cibler vos tâches.
                </p>
            </div>
            
            <button type="button" 
                    id="trigger-category-modal-btn" 
                    class="w-full flex flex-col items-center justify-center gap-y-2.5 mt-4 rounded-xl p-5 border-2 border-dashed border-accent/30 bg-white text-center transition-all duration-200 hover:bg-white hover:border-accent hover:shadow-sm group select-none">
                <div class="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-all duration-200">
                    <span class="text-xl font-bold">+</span>
                </div>
                <span class="text-sm font-bold text-accent">${categoryConfig.buttonText}</span>
                <span class="text-xs bg-accent/10 text-accent px-2.5 py-1 rounded font-bold mt-1">${categoryConfig.currentSelection}</span>
            </button>
        </div>
    `;

    // 3. Assemblage final : gap-4 augmenté à gap-5 pour donner encore plus d'air
    const dashboardLayoutHTML = `
        <div class="grid grid-cols-4 gap-5 w-full items-stretch">
            <div class="col-span-3 grid grid-cols-3 gap-4">
                ${leftGridHTML}
            </div>
            <div class="col-span-1">
                ${rightPanelHTML}
            </div>
        </div>
    `;

    return renderCriteriaModalContainer(dashboardLayoutHTML);
}



/**
 * Génère le conteneur HTML de la modale de sélection des catégories (Style strict/bloquant).
 * * @param {string} categoriesHTML - La liste des catégories fictives générée en amont.
 * @returns {string} La chaîne HTML de la seconde modale.
 */
function renderCategoryModalContainer(categoriesHTML) {
    return `
        <div class="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-60" id="category-modal-overlay">
            <div class="bg-white rounded-3xl p-8 w-11/12 max-w-2xl h-auto flex flex-col gap-y-6 shadow-2xl border-t-4 border-accent animate-scale-up" id="category-dialog-container">
                
                <div class="flex flex-col gap-y-4">
                    <h3 class="text-xl font-bold text-gray-800">Choisir une catégorie</h3>
                    
                    <div class="relative w-full">
                        <input type="text" 
                            id="category-search-input" 
                            placeholder="Rechercher une catégorie..." 
                            class="w-full pl-4 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-accent transition-all" />
                    </div>
                    
                    <form id="category-selection-form" class="w-full">
                        <ul id="category-list-container" class="grid grid-cols-2 gap-4 max-h-[280px] overflow-y-auto pr-1">
                            ${categoriesHTML}
                        </ul>
                    </form>
                </div>

                <div class="flex justify-end gap-x-4 pt-4 border-t border-gray-100">
                    <button type="button" id="category-cancel-btn" class="border border-gray-200 text-gray-500 rounded-xl px-6 py-2.5 text-sm font-bold hover:bg-error hover:text-white transition-all duration-200">
                        Annuler
                    </button>
                    <button type="submit" form="category-selection-form" id="category-submit-btn" class="bg-accent text-white rounded-xl px-8 py-2.5 text-sm font-bold shadow-sm hover:opacity-90 transition-all duration-200">
                        Valider la catégorie
                    </button>
                </div>
            </div>
        </div>
    `;
}



/**
 * Génère l'interface de la modale de catégories avec les données réelles de l'utilisateur.
 * @param {Array<Object>} userCategories - Le tableau des catégories récupérées du localStorage/state.
 * @returns {string} Le composant HTML complet.
 */
export function renderCategorySelection(userCategories = []) {
    // Si l'utilisateur n'a pas encore de catégories, on évite un rendu vide
    console.log(userCategories)
    if (userCategories.length === 0) {
        return renderCategoryModalContainer(`
            <li class="col-span-2 text-center py-6 text-sm text-gray-400 italic">
                Aucune catégorie disponible.
            </li>
        `);
    }

    const categoriesHTML = userCategories.map(cat => `
        <li class="category-item cursor-pointer flex items-center justify-between rounded-xl p-3.5 border border-gray-100 bg-gray-50/50 transition-all duration-200 hover:border-accent/40 hover:bg-white group select-none">
            <label class="flex items-center gap-x-3 w-full cursor-pointer">
                <input type="radio" name="category-choice" value="${cat.id}" class="category-radio h-4 w-4 border-gray-300 text-accent focus:ring-accent transition-all duration-200" />
                
                <span class="w-3 h-3 rounded-full shrink-0 display-inline-block" style="background-color: ${cat.color || '#64748B'}"></span>
                
                <span class="text-sm font-semibold text-gray-700 group-hover:text-gray-900 transition-colors">${cat.name}</span>
            </label>
        </li>
    `).join('');

    return renderCategoryModalContainer(categoriesHTML);
}
