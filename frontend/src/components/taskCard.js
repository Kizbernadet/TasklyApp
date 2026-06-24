/** IMPORATIONS DES FONCTIONS USUELLES DEPUIS UTILS.JS */
import { 
    getPriorityConfig,  
    getStatusConfig, 
    formatTaskDeadline, 
    formatToInputDate
} from "../utils/utils";

/**
 * COMPOSANT UNITAIRE : Génère l'élément DOM d'une tâche
 * @param {Object} task - L'objet tâche reçu du serveur
 * @returns {HTMLElement} L'élément DOM configuré
 */
export function createTaskCard(task) {
  const card = document.createElement('div');
  
  // Tag de l'identifiant unique pour la future délégation d'événements
  card.setAttribute('data-id', task.id);
  
  // 1. Récupération des configurations via les utilitaires
  const priorityInfo = getPriorityConfig(task.priority);
  const statusInfo = getStatusConfig(task.status); // Correction ici : getStatusConfig
  const formattedDeadline = formatTaskDeadline(task.deadline);
  
  // 2. Gestion de la classe de base et de l'état "Terminé" (Opacité réduite si fait)
  card.className = `taskCard border-l-4 ${priorityInfo.borderClass} ${statusInfo.isDone ? 'opacity-60 transition-opacity' : ''}`;
  
  const uniqueId = `task-${task.id}`;

  // Log de débogage propre
  console.log(`[TASK #${task.id}] Status: ${statusInfo.label} | Priority: ${priorityInfo.label} | Deadline: ${formattedDeadline}`);

  // 3. Extraction sécurisée de l'objet catégorie imbriqué
  const categoryName = task.category ? task.category.name : "Général";
  const categoryColor = task.category ? task.category.color : "#9CA3AF"; // Gris par défaut

  card.innerHTML = `
    <input type="checkbox" id="${uniqueId}" class="peer sr-only task-status-checkbox" ${statusInfo.isDone ? 'checked' : ''} />

    <label for="${uniqueId}" class="taskCheckbox ${statusInfo.isDone ? 'bg-purple-600 border-purple-600 text-white' : ''}">
      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </label>

    <div class="taskDescription w-full">
      <label for="${uniqueId}" class="taskTitle ${statusInfo.isDone ? 'line-through text-gray-400' : 'text-gray-800'} font-medium cursor-pointer">
        ${task.title}
      </label>
      
      <div class="taskContent flex flex-wrap gap-2 mt-2 list-none">
        <li class="flex items-center gap-x-1 text-xs text-gray-500">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-400">
            <path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" /><path d="m9 16 2 2 4-4" />
          </svg>
          <span>${formattedDeadline}</span>
        </li>
        
        <li class="ring-1 px-2 py-0.5 rounded-md text-white shadow-sm flex items-center" style="background-color: ${categoryColor}; border-color: ${categoryColor}">
          <span class="uppercase font-bold text-[10px] tracking-wide">${categoryName}</span>
        </li>
        
        <li class="ring-1 px-2 py-0.5 rounded-md shadow-sm flex items-center ${priorityInfo.badgeClass}">
          <span class="uppercase font-bold text-[10px] tracking-wide">${priorityInfo.label}</span>
        </li>

        <li class="ring-1 px-2 py-0.5 rounded-md shadow-sm flex items-center ${statusInfo.badgeClass}">
          <span class="uppercase font-bold text-[10px] tracking-wide">${statusInfo.label}</span>
        </li>
      </div>
    </div>

    <div class="card_actions flex items-center gap-x-1">
      <button class="hover:btn-info btn-detail" title="Détails">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 5h18M3 12h18M3 19h18" /></svg>
      </button>
      <button class="hover:btn-warning btn-edit" title="Modifier">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 21h8M15 5l4 4M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /></svg>
      </button>
      <button class="hover:btn-error btn-delete" title="Supprimer">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
      </button>
    </div>`;

  return card;
}