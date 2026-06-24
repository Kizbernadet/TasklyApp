/* ==========================================================================
   MODULE : TASK VIEWS
   Gère uniquement la génération du squelette HTML structurel de la vue
   ========================================================================== */

/**
 * Génère le squelette HTML de base de la vue des tâches
 * @returns {string} Squelette HTML
 */
export function renderTasksView() {
  return `
    <div id="tasks-content" data-target="tasks" class="box">
        <section class="horizontal-container sub-container">
            <button id="btn-open-create-task" class="btn btn-soft btn-accent btn-wide ring-1 ring-accent">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-copy-plus">
                <line x1="15" x2="15" y1="12" y2="18" />
                <line x1="12" x2="18" y1="15" y2="15" />
                <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
              </svg>
              <span>Ajouter une nouvelle tâche</span>
            </button>

            <div class="filters flex gap-x-2">
                <button class="filter-disabled" id='sorting-filter' data-filter-state="false">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-down-wide-narrow hidden"><path d="m3 16 4 4 4-4M7 20V4M11 4h10M11 8h7M11 12h4" /></svg><span>Trier</span>
                </button>
                <button class="btn btn-soft" id='criteria-filter' data-filter-state="true">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-funnel"><path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z" /></svg><span>Filtrer</span>
                </button>
            </div>
        </section>
        
        <section class="vertical-container main-container gap-y-1.5">
          <div class="w-full h-10 flex flex-row justify-between items-center">
            <h1 class="text-base font-bold capitalize pl-4 text-gray-700">Toutes mes tâches</h1>
          </div>
          <div id="tasksContainer" class="taskBox"></div>
        </section>
    </div>`;
}