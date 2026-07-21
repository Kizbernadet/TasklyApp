/* ==========================================================================
   DIALOGROUTER.JS - L'Aiguilleur et Gestionnaire de PopUps
   Rôle : Gérer l'apparition, la fermeture et capturer les actions
   ou les promesses de retour liées aux PopUps.
   ========================================================================== */

// IMPORTS DES FONCTIONS D'INTERACTION API
import { tryCreateCategory, } from "./interactions/categoryInteractions";

// 1. IMPORTS DES TEMPLATES DE POPUPS
import { 
  renderSuccessDialog, 
  renderWarningDialog, 
  renderErrorDialog, 
  renderAuthRedirectDialog, 
  renderDeleteConfirmDialog, 
  renderEditConfirmDialog, 
  renderTaskDetailsDialog, 
  renderEditFormDialog, 
  renderCreateFormDialog, 
  renderCreateCategoryFormDialog,
  renderCriteriaFilter,
  renderCategorySelection, 
} from "./components/dialogs";

// 2. REGISTRE DES POPUPS (Dictionnaire de correspondance)
export const dialogRegistry = {
  success: renderSuccessDialog, 
  warning: renderWarningDialog, 
  error: renderErrorDialog,     
  authError: renderAuthRedirectDialog, 
  confirmDelete: renderDeleteConfirmDialog, 
  confirmEdit: renderEditConfirmDialog, 
  taskDetails: renderTaskDetailsDialog, 
  taskEditForm: renderEditFormDialog, 
  taskCreateForm: renderCreateFormDialog, 
  categoryCreateForm: renderCreateCategoryFormDialog, 
  criteriaFilter :renderCriteriaFilter, 
  categorySelection : renderCategorySelection, 
};

/**
 * Configuration des PopUps selon les statuts HTTP renvoyés par le Backend
 */
export const httpDialogConfigs = {
    200: { type: "success", title: "Connexion Réussie", message: "Ravi de vous revoir sur Taskly ! Préparation de votre espace..." },
    201: { type: "success", title: "Inscription Réussie !", message: "Votre compte a été créé avec succès. Vous pouvez maintenant vous connecter." },
    401: { type: "error", title: "Identifiants Invalides", message: "Le mot de passe saisi est incorrect. Veuillez réessayer." },
    409: { type: "warning", title: "Compte Existant", message: "Cette adresse email est déjà associée à un compte. Essayez de vous connecter." },
    sessionExpired: { type: "authError", title: "Session Expirée", message: "Votre connexion a expiré ou n'est plus valide. Pour continuer à gérer vos tâches en toute sécurité, veuillez vous reconnecter." },
    404: { type: "error", title: "Ressource Introuvable", message: "Impossible de récupérer vos tâches. Votre profil utilisateur seems introuvable." },
    500: { type: "error", title: "Erreur Serveur", message: "Notre serveur rencontre un problème technique. Veuillez réessayer ultérieurement." },
    warningDefault: { type: "warning", title: "Saisie Incorrecte", message: "Veuillez vérifier le remplissage du formulaire." }, 
    default: { type: "error", title: "Erreur Inconnue", message: "Une erreur imprévue est survenue lors de la communication avec le serveur." }
};

/**
 * Cible le conteneur principal pour injecter la PopUp
 */
const bodyContainer = document.body;

/**
 * Ouvre une PopUp de manière dynamique et retourne une Promesse
 */
export function openDialog(type, title, message, taskId = null, data = null) {
  return new Promise((resolve) => {
    console.log(`%c[PopUp System] 🚀 openDialog() appelé pour: "${type}" (ID Tâche lié: ${taskId})`, "color: #3b82f6; font-weight: bold;");

    // 1. Récupération de la fonction de rendu correspondante
    const renderFn = dialogRegistry[type];
    if (!renderFn) {
        console.error(`[PopUp System] ❌ Le type de PopUp "${type}" n'existe pas.`);
        resolve(false);
        return;
    }

    // ============================================================
    // EXTRACTION DU LOCALSTORAGE AVANT LE RENDU (Pour l'édition)
    // ============================================================
    let taskData = null;
    if (taskId && type === "taskEditForm") {
        try {
            const localTasks = JSON.parse(localStorage.getItem("tasks")) || [];
            taskData = localTasks.find(t => String(t.id) === String(taskId));
            console.log(`[PopUp System] 📂 Données de la tâche extraites pour pré-remplissage :`, taskData);
        } catch (err) {
            console.error("[PopUp System] 💥 Échec du chargement de la tâche depuis le localStorage :", err);
        }
    }

    // 2. Injection du HTML dans le DOM avec identifiant unique
    const dialogWrapper = document.createElement("div");
    dialogWrapper.id = `dialog-wrapper-${type}`; 
    dialogWrapper.className = "dialog-single-wrapper"; 
    
    // On passe taskData à la fonction de rendu pour qu'elle puisse injecter les valeurs par défaut
    // Note : Pour criteriaFilter, title et message peuvent être détournés ou ignorés selon tes paramètres passés
    dialogWrapper.innerHTML = renderFn(title, message, taskData);
    bodyContainer.appendChild(dialogWrapper);
    console.log(`[PopUp System] 🏛️ Wrapper injecté dans le DOM: "#dialog-wrapper-${type}"`);

    // ============================================================
    // INJECTION DE L'ID SUR LE BOUTON D'ÉDITION
    // ============================================================
    const editForm = document.getElementById("dialog-submit-edit-btn");
    if (editForm && taskId) {
        // On s'assure que le bouton porte l'ID pour la soumission à l'étape 5
        editForm.setAttribute("data-task-id", taskId);
    }

    // 3. Gestion de la fermeture automatique (Pour le cas Succès / Vert)
    if (type === "success") {
        setTimeout(() => {
            console.log(`[PopUp System] ⏱️ Fermeture automatique de la PopUp success.`);
            closeDialog(type);
            resolve(true); 
        }, 1500);
        return;
    }

    // 4. Gestion des clics sur les boutons classiques & confirmations
    const confirmBtn = document.getElementById("dialog-confirm-btn");
    const retryBtn = document.getElementById("dialog-retry-btn");
    const authBtn = document.getElementById("dialog-auth-btn");
    const cancelBtn = document.getElementById("dialog-cancel-btn");
    const confirmDeleteBtn = document.getElementById("dialog-confirm-delete-btn");
    const confirmEditBtn = document.getElementById("dialog-confirm-edit-btn");
    const closeDetailsBtn = document.getElementById("dialog-close-details-btn");
    
    // Boutons spécifiques au filtre
    const criteriaCancelBtn = document.getElementById("criteria-cancel-btn");
    const criteriaSubmitBtn = document.getElementById("criteria-submit-btn");

    if (cancelBtn) {
        cancelBtn.addEventListener("click", () => {
            console.log(`[PopUp System] 🖱️ Clic dētectē sur #dialog-cancel-btn (type: ${type})`);
            closeDialog(type);
            resolve(false);
        });
    }

    if (criteriaCancelBtn) {
        criteriaCancelBtn.addEventListener("click", () => {
            console.log(`[PopUp System] 🖱️ Clic détecté sur #criteria-cancel-btn`);
            closeDialog(type);
            resolve(false);
        });
    }

    if (confirmBtn) {
        confirmBtn.addEventListener("click", () => {
            closeDialog(type);
            resolve(true);
        });
    }

    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener("click", () => {
            closeDialog(type);
            resolve(true);
        });
    }

    if (confirmEditBtn) {
        confirmEditBtn.addEventListener("click", () => {
            closeDialog(type); 
            resolve(true); 
        });
    }

    if (retryBtn) {
        retryBtn.addEventListener("click", () => {
            closeDialog(type);
            resolve(true);
        });
    }

    if (closeDetailsBtn) {
        closeDetailsBtn.addEventListener("click", () => {
            closeDialog(type);
            resolve(true);
        });
    }

    if (authBtn) {
        authBtn.addEventListener("click", () => {
            closeDialog(type);
            resolve(true);
        });
    }

    // ============================================================
    // 5. CAPTURE DU FORMULAIRE D'ÉDITION DE TÂCHE
    // ============================================================
    if (editForm) {
        editForm.addEventListener("click", (e) => {
            e.preventDefault(); 

            const currentTaskId = editForm.getAttribute("data-task-id") || editForm.closest("form")?.getAttribute("data-id");

            console.log(`%c[PopUp System] 📝 Interception UPDATE — Tâche ID: ${currentTaskId}`, "color: #0284c7; font-weight: bold;");

            const updatedData = {
                id: currentTaskId, 
                title: document.getElementById("edit-title").value.trim(),
                description: document.getElementById("edit-description").value.trim(),
                priority: document.getElementById("edit-priority").value,
                deadline: document.getElementById("edit-deadline").value || null
            };

            // Log de comparaison avec l'état actuel dans le localStorage
            try {
                const localTasks = JSON.parse(localStorage.getItem("tasks")) || [];
                const previousState = localTasks.find(t => String(t.id) === String(currentTaskId));
                
                if (previousState) {
                    console.log("[PopUp System] 🔄 État PRÉCÉDENT (localStorage) :", previousState);
                    console.log("[PopUp System] 🚀 Nouvel état PROPOSÉ (Formulaire) :", updatedData);
                } else {
                    console.warn(`[PopUp System] ⚠️ Tâche ${currentTaskId} introuvable dans le localStorage.`);
                }
            } catch (err) {
                console.error("[PopUp System] 💥 Échec de la lecture du localStorage pour les logs :", err);
            }

            console.log(`[PopUp System] 🧹 Fermeture de la PopUp "taskEditForm" et transmission de l'ID + Data.`);
            closeDialog("taskEditForm"); 
            resolve(updatedData); 
        });
    }

    // ============================================================
    // 6. CAPTURE DU FORMULAIRE DE CRÉATION DE TÂCHE
    // ============================================================
    const createForm = document.getElementById("create-task-form");
    if (createForm) {

        const searchInput = document.getElementById("category-search-input");
        const dropdownPanel = document.getElementById("category-dropdown-panel"); 
        const resultsList = document.getElementById("category-results-list");
        const createTrigger = document.getElementById("category-create-trigger");
        const hiddenInput = document.getElementById("create-category-id"); 
        const btnValidateCta = document.getElementById("btn-validate-category-cta");

        const selectedSticker = document.getElementById("category-selected-sticker");
        const stickerColorBadge = document.getElementById("sticker-color-badge");
        const stickerNameText = document.getElementById("sticker-name-text");
        const btnRemoveSticker = document.getElementById("btn-remove-category-sticker");

        let pendingSelection = { id: "", name: "", color: "" };

        function activateCategorySticker(name, color) {
            console.log(`%c[PopUp System] 🏷️ Activation du Sticker: "${name}" (${color})`, "color: #8b5cf6; font-weight: bold;");
            
            if (stickerNameText) stickerNameText.textContent = name;
            if (stickerColorBadge) stickerColorBadge.style.backgroundColor = color || "#64748B";

            if (searchInput) searchInput.classList.add("hidden");
            if (dropdownPanel) {
                dropdownPanel.classList.remove("flex");
                dropdownPanel.classList.add("hidden");
            }
            if (selectedSticker) {
                selectedSticker.classList.remove("hidden");
                selectedSticker.classList.add("flex");
            }
        }

        function deactivateCategorySticker() {
            console.log("%c[PopUp System] 🫗 Désactivation du Sticker. Retour au champ de recherche.", "color: #6b7280;");
            
            if (hiddenInput) hiddenInput.value = "";
            if (searchInput) {
                searchInput.value = "";
                searchInput.classList.remove("hidden");
            }

            if (selectedSticker) {
                selectedSticker.classList.remove("flex");
                selectedSticker.classList.add("hidden");
            }

            const allItems = resultsList.querySelectorAll(".category-item");
            allItems.forEach(el => {
                const checkbox = el.querySelector(".category-checkbox");
                if (checkbox) {
                    checkbox.checked = (el.getAttribute("data-id") === "");
                }
            });
        }

        if (btnRemoveSticker) {
            btnRemoveSticker.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                deactivateCategorySticker();
            });
        }

        function attachQuickAddEvent() {
            const btnQuickAdd = document.getElementById("btn-quick-add-category");
            if (!btnQuickAdd) return;

            btnQuickAdd.onclick = async () => {
                const newCategoryName = searchInput.value.trim();
                if (!newCategoryName) return;

                console.log(`%c[PopUp System] 🔗 Interception QuickAdd lancée pour: "${newCategoryName}"`, "color: #d97706;");

                const categoryData = await openDialog("categoryCreateForm", "Nouvelle Catégorie", newCategoryName);
                
                if (!categoryData) {
                    console.log("%c[PopUp System] 🛑 Création de catégorie annulée.", "color: #ef4444;");
                    return;
                }

                try {
                    const createdCategory = await tryCreateCategory(categoryData);
                    console.log("[PopUp System] ✅ Catégorie créée côté serveur:", createdCategory);

                    if (createdCategory && createdCategory.id) {
                        const newLi = document.createElement("li");
                        newLi.className = "category-item flex items-center justify-between p-2.5 hover:bg-gray-50 rounded-xl cursor-pointer transition-all";
                        newLi.setAttribute("data-id", createdCategory.id);
                        newLi.setAttribute("data-name", createdCategory.name);
                        newLi.innerHTML = `
                            <div class="flex items-center gap-x-2.5">
                                <span class="w-2.5 h-2.5 rounded-full" style="background-color: ${createdCategory.color || '#64748B'}"></span>
                                <span class="font-medium text-gray-700">${createdCategory.name}</span>
                            </div>
                            <input type="checkbox" class="category-checkbox checkbox checkbox-sm checkbox-accent rounded-md pointer-events-none" checked />
                        `;
                        resultsList.appendChild(newLi);

                        hiddenInput.value = createdCategory.id;
                        activateCategorySticker(createdCategory.name, createdCategory.color);

                        if (createTrigger) createTrigger.classList.add("hidden");
                    }
                } catch (error) {
                    console.error("[PopUp System] 💥 Erreur lors de l'injection :", error);
                }
            };
        }

        function filterCategories(textQuery) {
            const localCategories = JSON.parse(localStorage.getItem("tasks_categories")) || [];
            console.log(`%c[Filter] 🔍 Saisie : "${textQuery}"`, "color: #f59e0b; font-weight: bold;");
            
            const query = textQuery.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
            const items = resultsList.querySelectorAll(".category-item");
            const MIN_CHARACTERS = 2;

            if (query.length < MIN_CHARACTERS) {
                items.forEach(item => {
                    item.style.display = item.getAttribute("data-id") === "" ? "flex" : "none";
                });
                createTrigger.classList.add("hidden");
                return;
            }

            let matchCount = 0;
            let exactMatchFound = false;

            items.forEach(item => {
                const id = item.getAttribute("data-id");
                const nameAttr = item.getAttribute("data-name") || "";
                const normalizedName = nameAttr.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

                if (id === "") {
                    item.style.display = "none";
                    return;
                }

                if (normalizedName.includes(query)) {
                    item.style.display = "flex";
                    matchCount++;
                } else {
                    item.style.display = "none";
                }
            });

            exactMatchFound = localCategories.some(cat => 
                cat.name.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === query
            );

            if (matchCount === 0 && !exactMatchFound) {
                if (btnValidateCta) btnValidateCta.classList.add("hidden"); 
                createTrigger.classList.remove("hidden");
                createTrigger.innerHTML = `
                    <div class="p-3 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-between gap-x-2 text-xs">
                        <p class="text-gray-600">Créer la catégorie "<span class="font-semibold">${textQuery.trim()}</span>" ?</p>
                        <button type="button" id="btn-quick-add-category" class="btn btn-xs btn-accent text-white rounded-lg px-3">Créer</button>
                    </div>
                `;
                attachQuickAddEvent();

            } else if (exactMatchFound) {
                if (btnValidateCta) btnValidateCta.classList.add("hidden"); 
                const matchedCategory = localCategories.find(cat => 
                    cat.name.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === query
                );

                createTrigger.classList.remove("hidden");
                createTrigger.innerHTML = `
                    <div class="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between gap-x-2 text-xs">
                        <p class="text-blue-700">La catégorie "<span class="font-semibold">${matchedCategory.name}</span>" existe déjà. Voulez-vous l'utiliser ?</p>
                        <button type="button" id="btn-validate-existing-match" class="btn btn-xs btn-info text-white rounded-lg px-3">Valider</button>
                    </div>
                `;

                document.getElementById("btn-validate-existing-match").onclick = () => {
                    hiddenInput.value = matchedCategory.id;
                    activateCategorySticker(matchedCategory.name, matchedCategory.color);
                    createTrigger.classList.add("hidden");
                };

            } else {
                createTrigger.classList.add("hidden");
                if (btnValidateCta) btnValidateCta.classList.add("hidden");
            }
        }

        searchInput.addEventListener("focus", () => {
            dropdownPanel.classList.remove("hidden");
            dropdownPanel.classList.add("flex");
            filterCategories(searchInput.value);
            if (btnValidateCta) btnValidateCta.classList.add("hidden");
        });

        searchInput.addEventListener("input", (e) => {
            filterCategories(e.target.value);
        });

        resultsList.addEventListener("click", (e) => {
            const item = e.target.closest(".category-item");
            if (!item) return;

            pendingSelection.id = item.getAttribute("data-id");
            pendingSelection.name = item.getAttribute("data-name");
            
            const colorSpan = item.querySelector("span[style*='background-color']");
            pendingSelection.color = colorSpan ? colorSpan.style.backgroundColor : "#64748B";

            const allItems = resultsList.querySelectorAll(".category-item");
            allItems.forEach(el => {
                const checkbox = el.querySelector(".category-checkbox");
                if (checkbox) checkbox.checked = (el === item);
            });

            if (btnValidateCta) {
                btnValidateCta.classList.remove("hidden"); 
                btnValidateCta.removeAttribute("disabled");
                btnValidateCta.classList.add("shadow-md");
            }
        });

        if (btnValidateCta) {
            btnValidateCta.addEventListener("click", () => {
                hiddenInput.value = pendingSelection.id;
                if (pendingSelection.id !== "") {
                    activateCategorySticker(pendingSelection.name, pendingSelection.color);
                } else {
                    searchInput.value = "";
                    dropdownPanel.classList.remove("flex");
                    dropdownPanel.classList.add("hidden");
                }
                btnValidateCta.setAttribute("disabled", "true");
                btnValidateCta.classList.remove("shadow-md");
            });
        }

        document.addEventListener("click", (e) => {
            if (!e.target.closest("#category-search-input") && !e.target.closest("#category-dropdown-panel")) {
                if (dropdownPanel) {
                    dropdownPanel.classList.remove("flex");
                    dropdownPanel.classList.add("hidden");
                }
                const currentValidId = hiddenInput.value;
                const allItems = resultsList.querySelectorAll(".category-item");
                allItems.forEach(el => {
                    const checkbox = el.querySelector(".category-checkbox");
                    if (checkbox) checkbox.checked = (el.getAttribute("data-id") === currentValidId);
                });
            }
        });
        
        searchInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") e.preventDefault();
        });

        createForm.addEventListener("submit", (e) => {
            e.preventDefault(); 
            const categoryValue = hiddenInput.value;

            const newData = {
                title: document.getElementById("create-title").value.trim(),
                description: document.getElementById("create-description").value.trim(),
                priority: document.getElementById("create-priority").value,
                deadline: document.getElementById("create-deadline").value || null,
                category_id: categoryValue ? parseInt(categoryValue, 10) : null
            };

            closeDialog("taskCreateForm");
            resolve(newData); 
        });
    }

    // ============================================================
    // 7. CAPTURE DU FORMULAIRE DE CRÉATION DE CATÉGORIE
    // ============================================================
    const catForm = document.getElementById("create-category-form");
    const catCancelBtn = document.getElementById("dialog-cat-cancel-btn");
    const paletteButtons = document.querySelectorAll(".color-palette-btn");
    const colorInput = document.getElementById("cat-create-color");

    paletteButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            if (colorInput) colorInput.value = btn.getAttribute("data-color");
            paletteButtons.forEach(b => b.classList.remove("ring-4", "ring-accent/40", "scale-105"));
            btn.classList.add("ring-4", "ring-accent/40", "scale-105");
        });
    });

    if (catForm) {
        catForm.addEventListener("submit", (e) => {
            e.preventDefault();
            console.log("[PopUp System] 📥 Soumission du formulaire #create-category-form déclenchée.");
            
            const colorInputElement = document.getElementById("cat-create-color");
            const finalColor = colorInputElement ? colorInputElement.value : "#64748B";

            const catData = {
                name: document.getElementById("cat-create-name").value.trim(),
                color: finalColor
            };

            console.log("[PopUp System] 📄 Données du formulaire catégorie extraites:", catData);
            closeDialog("categoryCreateForm"); 
            resolve(catData); 
        });
    }

    if (catCancelBtn) {
        catCancelBtn.addEventListener("click", () => {
            console.log("[PopUp System] 🖱️ Clic détecté sur #dialog-cat-cancel-btn (Annulation catégorie).");
            closeDialog("categoryCreateForm"); 
            resolve(false); 
        });
    }


    // ============================================================
    // 8. LOGIQUE INTERACTIVE DU MODAL DE FILTRAGE (CRITERIAFILTER)
    // ============================================================
    const criteriaFilterForm = document.getElementById("criteria-filter-form");
    const userCategories = JSON.parse(localStorage.getItem("tasks_categories")) || [];


    if (criteriaFilterForm && type === "criteriaFilter") {

        // 1. Écouter le changement des radios (Ton code actuel, inchangé)
        criteriaFilterForm.addEventListener("change", (e) => {
            if (e.target.classList.contains('property-radio')) {
                const radio = e.target;
                const currentName = radio.name;
                const siblingRadios = criteriaFilterForm.querySelectorAll(`input[name="${currentName}"]`);
                siblingRadios.forEach(r => {
                    const li = r.closest('.criteria-item');
                    if (li) {
                        li.classList.remove('border-accent', 'bg-accent/5', 'shadow-xs');
                        li.classList.add('border-gray-100', 'bg-white');
                    }
                });
                if (radio.checked) {
                    const activeLi = radio.closest('.criteria-item');
                    if (activeLi) {
                        activeLi.classList.remove('border-gray-100', 'bg-white');
                        activeLi.classList.add('border-accent', 'bg-accent/5', 'shadow-xs');
                    }
                }
            }
        });

        // 2. Écouter le clic sur le bouton CTA de la catégorie
        const categoryBtn = document.getElementById("trigger-category-modal-btn");
        if (categoryBtn) {   
            categoryBtn.addEventListener("click", () => {
                const criteriaOverlay = document.getElementById('filter-modal-overlay');
                if (criteriaOverlay) criteriaOverlay.classList.add('hidden');
                
                // Correction 1 : On passe directement la variable sans "data ="
                openDialog("categorySelection", userCategories)
                    .then((selectedCategory) => {
                        if (selectedCategory) {
                            // On cible le badge textuel du bouton CTA
                            const badge = categoryBtn.querySelector("span:last-child");
                            if (badge) {
                                // Correction 2 : On utilise .name au lieu de .label
                                badge.textContent = selectedCategory.name;
                                
                                // Optionnel pour le design : Appliquer la vraie couleur de la catégorie en fond/texte
                                badge.style.backgroundColor = `${selectedCategory.color}20`; // 20 = ~12% d'opacité
                                badge.style.color = selectedCategory.color;
                                
                                badge.classList.remove('bg-accent/10', 'text-accent');
                            }
                            
                            // Sauvegarde de l'ID pour la soumission finale
                            categoryBtn.setAttribute("data-selected-category-id", selectedCategory.id);
                        }
                        
                        if (criteriaOverlay) criteriaOverlay.classList.remove('hidden');
                    })
                    .catch(() => {
                        if (criteriaOverlay) criteriaOverlay.classList.remove('hidden');
                    });
            });
        }

        // 3. Intercepter la soumission (Ton code actuel, inchangé)
        criteriaFilterForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const selectedFilters = {};
            const checkedRadios = criteriaFilterForm.querySelectorAll(".property-radio:checked");
            
            checkedRadios.forEach(radio => {
                const group = radio.closest(".property-group");
                if (group) {
                    const propertyKey = group.getAttribute("data-property-target");
                    selectedFilters[propertyKey] = radio.value;
                }
            });

            // Ajout final : On récupère aussi la catégorie stockée sur le bouton si elle existe
            const selectedCatId = categoryBtn ? categoryBtn.getAttribute("data-selected-category-id") : null;
            if (selectedCatId) {
                selectedFilters["category_id"] = selectedCatId;
            }
            
            closeDialog("criteriaFilter");
            resolve(selectedFilters);
        });
    }

    // =================================================================
    // 8. LOGIQUE INTERACTIVE DU MODAL DE FILTRAGE (CRITERIAFILTER)
    // =================================================================


    // ======================================================================
    // 9. LOGIQUE INTERACTIVE DU MODAL DE CATEGORIES (CATEGORYSELECTION)
    // ======================================================================

    // 1. On valide d'abord le TYPE de modale actuellement traité par openDialog
    if (type === "categorySelection") {

        console.log("MODALE CATEGORIE SELECTION")
        
        // 2. C'est ICI, une fois le wrapper injecté, qu'on cible le formulaire dans le DOM
        const categoryForm = document.getElementById("category-selection-form");
        
        if (categoryForm) {
            console.log("🚀 Modale Catégories détectée, branchement des événements !");

            categoryForm.addEventListener("change", (e) => {

                    if (e.target.classList.contains('category-radio')) {
                    categoryForm.querySelectorAll('.category-item').forEach(li => {
                        li.classList.remove('border-accent', 'bg-white', 'shadow-xs');
                        li.classList.add('border-gray-100', 'bg-gray-50/50');
                    });
                    
                    const activeLi = e.target.closest('.category-item');
                    if (activeLi) {
                        activeLi.classList.remove('border-gray-100', 'bg-gray-50/50');
                        activeLi.classList.add('border-accent', 'bg-white', 'shadow-xs');
                    }
                }

            })

            const cancelBtn = document.getElementById("category-cancel-btn");
            if (cancelBtn) {
                cancelBtn.addEventListener("click", () => {
                    closeDialog("categorySelection");
                    reject();
                });
            }

            categoryForm.addEventListener("submit", (e) => {
                
                e.preventDefault();
                const checkedRadio = categoryForm.querySelector(".category-radio:checked");
                if (checkedRadio) {
                    const activeLi = checkedRadio.closest('.category-item');

                    console.log("LI", activeLi)

                    console.log('CHECK SUR UNE CATEGORIE')
                    
                    // Extraction ciblée du span contenant le texte du nom
                    const nameSpan = activeLi ? activeLi.querySelector('span:last-child') : null;

                    console.log("NOM CATEGORIE", nameSpan)
                    // Extraction de la couleur depuis le style en ligne de la pastille
                    const colorDot = activeLi ? activeLi.querySelector('span:first-of-type') : null;
                    const chosenColor = colorDot ? colorDot.style.backgroundColor : '#64748B';
                    
                    const categoryData = {
                        id: checkedRadio.value,
                        name: nameSpan ? nameSpan.textContent : "Sans titre",
                        color: chosenColor
                    };

                    console.log("CATEGORIE CHOISIE", categoryData)
                    
                    closeDialog("categorySelection");
                    resolve(categoryData); // On transmet l'objet complet enrichi
                } else {
                    closeDialog("categorySelection");
                    reject();
                }
            });
        }
    }

    // ======================================================================
    // 9. LOGIQUE INTERACTIVE DU MODAL DE CATEGORIES (CATEGORYSELECTION)
    // ======================================================================

  });
}




















/**
 * Supprime proprement une PopUp spécifique du DOM sans toucher aux autres
 */
function closeDialog(type) {
  console.log(`%c[PopUp System] 🧹 closeDialog() demandée pour: "${type}"`, "color: #10b981; font-weight: bold;");
  if (type) {
      const specificWrapper = document.getElementById(`dialog-wrapper-${type}`);
      if (specificWrapper) {
          specificWrapper.remove();
          console.log(`[PopUp System] 🪓 Émancipation réussie: "#dialog-wrapper-${type}" a été retiré.`);
          return;
      } else {
          console.warn(`[PopUp System] ⚠️ Élément "#dialog-wrapper-${type}" introuvable lors de la suppression.`);
      }
  }
  
  const wrappers = document.querySelectorAll(".dialog-single-wrapper");
  if (wrappers.length > 0) {
      console.log("[PopUp System] 🪵 Fallback activé: suppression de la dernière PopUp ouverte de la pile.");
      wrappers[wrappers.length - 1].remove(); 
  }
}

/**
 * Gère la soumission du formulaire de création d'une catégorie et intercepte les doublons.
 */
async function handleCategorySubmission(name, color) {
    const submitBtn = document.getElementById('btn-quick-add-category'); 
    
    try {
        submitBtn.innerText = "Création...";
        submitBtn.disabled = true;

        const newCategory = await tryCreateCategory({ name, color });
        if (typeof selectCategoryInSticker === "function") selectCategoryInSticker(newCategory.id, newCategory.name, newCategory.color);
        if (typeof closeDropdownPanel === "function") closeDropdownPanel(); 

    } catch (error) {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerText = "Créer la catégorie";
        }

        const errorMessagePanel = document.getElementById('category-create-trigger'); 
        if (!errorMessagePanel) return;
        
        errorMessagePanel.innerHTML = `
            <div class="p-3 bg-yellow-50 border border-yellow-200 rounded-xl flex flex-col gap-y-2 mt-2 text-xs">
                <p class="text-yellow-700 font-medium">⚠️ La catégorie "${name}" existe déjà.</p>
                <div class="flex gap-x-2">
                    <button type="button" id="btn-select-existing-cat" class="btn btn-xs btn-warning text-white rounded-lg px-2">
                        La sélectionner
                    </button>
                    <button type="button" id="btn-cancel-duplicate" class="btn btn-xs btn-ghost text-gray-500 rounded-lg px-2">
                        Changer de nom
                    </button>
                </div>
            </div>
        `;

        document.getElementById('btn-select-existing-cat').onclick = () => {
            const existingLi = document.querySelector(`.category-item[data-name="${name}"]`);
            if (existingLi) {
                existingLi.click(); 
            } else {
                window.location.reload(); 
            }
        };

        document.getElementById('btn-cancel-duplicate').onclick = () => {
            const searchInput = document.getElementById('category-search-input');
            if (searchInput) {
                searchInput.value = ""; 
                searchInput.focus();   
            }
            errorMessagePanel.classList.add('hidden');
        };
    }
}



