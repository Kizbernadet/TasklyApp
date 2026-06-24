/**
 * ============================================================
 * ROUTER.JS - Le Système de Routage Centralisé (SPA)
 * Rôle : Gérer TOUTES les transitions de pages de l'application.
 * ============================================================
 */

// 1. IMPORTS DES VUES GLOBALES (Squelettes HTML fixes)
import { renderLogin, initLoginEvents } from "./views/login.js";
import { renderMainTemplate } from "./components/dashboardTemplate.js";
import { renderDashboard } from "./views/dashboardView.js";
import { renderTasksView } from "./views/taskView.js";
import { renderNotesView } from "./views/notes.js";

// 2. IMPORTS DES INTERACTIONS / ÉVÉNEMENTS (Logiques dynamiques des vues)
import { initTasksEvents } from "./interactions/tasksInteractions.js";
import { initCategoryInteractions } from "./interactions/categoryInteractions.js";

/* ============================================================
   CONFIGURATIONS & REGISTRES
   ============================================================ */

/**
 * Conteneur HTML principal de l'application (l'élément racine #main)
 * @type {HTMLElement}
 */
const mainContainer = document.querySelector("#main");

/**
 * Registre des sous-vues accessibles depuis la barre latérale (Sidebar)
 * @type {Object.<string, Function>}
 */
const viewRegistry = {
  dashboard: renderDashboard,
  tasks: renderTasksView,
  notes: renderNotesView,
  settings: renderSettingView,
  notfound: renderNotFoundPage,
};

/**
 * Variables d'État (State) de la navigation
 */
let currentView = "dashboard"; 


/* ============================================================
   MOTEURS DE RENDU STATIQUES (SÉCURITÉ)
   ============================================================ */

function renderSettingView() {
  return `
    <div id="notfound-content" data-target="settings" class="grow rounded-2xl p-1.5 flex justify-center items-center">
        <h1 class="text-2xl font-bold text-red-700">Paramètres non configurés</h1>
    </div>`;
}

function renderNotFoundPage() {
  return `
    <div id="notfound-content" data-target="notfound" class="grow rounded-2xl p-1.5 flex justify-center items-center">
        <h1 class="text-2xl font-bold text-red-700">Page Introuvable</h1>
    </div>`;
}


/* ============================================================
   FONCTIONS DE NAVIGATION (LOGIQUE)
   ============================================================ */

/**
 * Navigue vers un écran majeur de l'application de haut niveau
 * @param {string} pageName - Nom de la page cible ("login" ou "dashboard")
 */
export function navigateTo(pageName) {
  mainContainer.setAttribute("data-page", pageName);
  interfaceController();
}

/**
 * Change dynamiquement le sous-contenu de la zone centrale (#main-content)
 * @param {string} viewName - Le nom de la vue ciblée (ex: "tasks")
 * @returns {string} Le nom de la vue effectivement chargée (sécurité)
 */
export function switchViews(viewName = "dashboard") {
  const innerContainer = document.getElementById("main-content");
  if (!innerContainer) return viewName;

  const renderRef = viewRegistry[viewName];
  
  if (!renderRef) {
    innerContainer.innerHTML = renderNotFoundPage();
    currentView = "notfound";
    return currentView;
  } else {
    innerContainer.innerHTML = renderRef();
    
    // Option A : Initialisation ciblée lors de l'injection du template HTML
    if (viewName === "tasks") {
        initTasksEvents();
        initCategoryInteractions(); // Chargé individuellement en parallèle pour la recherche
    }
    
    return viewName;
  }
}

/**
 * Contrôleur principal de l'affichage de premier niveau
 */
function interfaceController() {
  const currentPage = mainContainer.getAttribute("data-page");

  if (currentPage === "login") {
    mainContainer.innerHTML = renderLogin();
    initLoginEvents(() => navigateTo("dashboard")); 
  } 
  else if (currentPage === "dashboard") {
    mainContainer.innerHTML = renderMainTemplate();
    initDashboardStructureEvents();
    currentView = "dashboard";
    switchViews(currentView);
  }
}


/* ============================================================
   GESTIONNAIRES D'ÉVÉNEMENTS LIÉS AU ROUTAGE (EVENTS)
   ============================================================ */

/**
 * Initialise l'interactivité liée à la structure du Dashboard (Sidebar et Clics Menu)
 */
function initDashboardStructureEvents() {
  const sidebar = document.getElementById("sidebar");
  const toggleBtn = document.getElementById("sidebar-toggle");
  const logoutBtn = document.getElementById("logout-btn");
  const allSpan = document.querySelectorAll("aside span");
  const menu = document.querySelector("#menu");

  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener("change", () => {
      if (toggleBtn.checked) {
        sidebar.style.width = "16.67%";
        sidebar.classList.remove("items-center");
        allSpan.forEach((span) => span.classList.remove("hidden"));
      } else {
        sidebar.style.width = "80px";
        sidebar.classList.add("items-center");
        allSpan.forEach((span) => span.classList.add("hidden"));
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      console.log("Utilisateur déconnecté");
      localStorage.removeItem("app_categories"); // Nettoyage optionnel du cache non sensible
      navigateTo("login");
    });
  }

  if (menu) {
    menu.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link) return;

      const target = link.getAttribute("data-view");
      if (currentView === target) return;

      const oldLink = menu.querySelector(`[data-view="${currentView}"]`);
      if (oldLink) {
        oldLink.classList.remove("currentView");
        link.classList.add("currentView");
      }

      currentView = switchViews(target);
      console.log("Nouvelle vue actuelle : ", currentView);
    });
  }
}

// Initialisation au chargement immédiat du script
document.addEventListener("DOMContentLoaded", interfaceController);