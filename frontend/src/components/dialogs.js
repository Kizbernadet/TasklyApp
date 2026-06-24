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
    formatTaskDeadline

} from "../utils/utils";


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
 * Génère le template HTML du modal permettant de choisir les critères de filtrage/tri
 * @param {Array} availableProperties - Liste des propriétés disponibles (ex: ['priority', 'status', 'title'])
 * @param {Object} currentFilterState - L'état actuel du filtre (optionnel, pour pré-remplir)
 * @returns {string} Chaîne HTML du modal
 */
export function renderCriteriaFilter(availableProperties = [], currentFilterState = {}) {
    
    // Génération des options du menu déroulant des propriétés pour le tri/filtre
    const propertiesOptions = availableProperties.map(prop => {
        // Traduction ou mise en forme propre pour l'affichage utilisateur
        let label = prop.replace('_', ' ');
        if (prop === 'created_at') label = 'Date de création';
        if (prop === 'priority') label = 'Priorité';
        if (prop === 'status') label = 'Statut';
        if (prop === 'title') label = 'Titre (Nom)';
        if (prop === 'category_id') label = 'Catégorie';

        return `<option value="${prop}">${label.toUpperCase()}</option>`;
    }).join('');

    return `
        <div class="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 animate-fadeIn" id="dialog-overlay">
            <div class="bg-white rounded-2xl p-6 w-11/12 max-w-md shadow-2xl border-t-8 border-accent flex flex-col gap-y-4 text-left">
                
                <div class="flex justify-between items-start gap-x-2">
                    <h2 class="text-xl font-bold text-gray-800">Filtrer & Trier les tâches</h2>
                    <span class="badge bg-accent text-white text-xs font-semibold uppercase px-2.5 py-1 rounded-md shadow-sm">
                        Options
                    </span>
                </div>
                
                <hr class="border-gray-100" />
                
                <form id="filter-form" class="flex flex-col gap-y-4">
                    
                    <div class="flex flex-col gap-y-1">
                        <label for="filter-property" class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Critère cible</label>
                        <select id="filter-property" class="w-full bg-gray-50 text-gray-700 p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-accent text-sm">
                            <option value="">-- Choisir un critère --</option>
                            ${propertiesOptions}
                        </select>
                    </div>

                    <div class="flex flex-col gap-y-1">
                        <label for="filter-value" class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Valeur du filtre (Optionnel)</label>
                        <input type="text" id="filter-value" placeholder="Ex: high, completed, ou laissez vide pour tout voir" 
                               class="w-full bg-gray-50 text-gray-700 p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-accent text-sm" />
                    </div>
                    
                    <div class="flex flex-col gap-y-1">
                        <label for="filter-order" class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Ordre du Tri</label>
                        <select id="filter-order" class="w-full bg-gray-50 text-gray-700 p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-accent text-sm">
                            <option value="true">Croissant (A-Z, Ancien -> Récent)</option>
                            <option value="false">Décroissant (Z-A, Récent -> Ancien)</option>
                        </select>
                    </div>

                    <div class="grid grid-cols-2 gap-3 mt-2">
                        <button type="button" id="dialog-close-details-btn" class="btn btn-outline border border-gray-300 text-gray-500 rounded-xl p-3 text-sm font-medium hover:bg-gray-50">
                            Annuler
                        </button>
                        <button type="submit" id="dialog-apply-filter-btn" class="btn bg-accent text-white rounded-xl p-3 text-sm font-bold shadow-md hover:opacity-90">
                            Appliquer
                        </button>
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