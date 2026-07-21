// ============================================================
    // 8. LOGIQUE INTERACTIVE DU MODAL DE FILTRAGE (CRITERIAFILTER)
    // ============================================================
    const criteriaFilterForm = document.getElementById("criteria-filter-form");
    const userCategories = JSON.parse(localStorage.getItem("tasks_categories")) || [];

    const container = document.getElementById("category-display-zone") || categoryBtn.closest('.border-dashed');
    if (container) {
        container.addEventListener("click", (e) => {
            const resetBtn = e.target.closest("#reset-category-btn");
            if (resetBtn) {
                e.stopPropagation(); // On évite de réouvrir la modale par erreur
                
                // 1. On nettoie l'identifiant stocké
                categoryBtn.removeAttribute("data-selected-category-id");
                
                // 2. On restaure le style initial (Ex: bordure grise ou accent en pointillés)
                container.style.borderColor = "";
                container.style.backgroundColor = "";
                
                // 3. On réinjecte le HTML initial de ta capture d'écran
                container.innerHTML = `
                    <div class="flex flex-col items-center justify-center p-4 text-center">
                        <span class="text-accent text-2xl mb-2">📁</span>
                        <span class="text-sm font-medium text-gray-600">Sélectionner une catégorie...</span>
                        <button type="button" class="mt-3 px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors">Aucune</button>
                    </div>
                `;
            }
        });
    }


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
        categoryBtn.addEventListener("click", () => {
            const criteriaOverlay = document.getElementById('filter-modal-overlay');
            if (criteriaOverlay) criteriaOverlay.classList.add('hidden');
            
            openDialog("categorySelection", userCategories)
                .then((selectedCategory) => {
                    if (selectedCategory) {
                        
                        // 1. On cible le conteneur en pointillés (la zone interactive complète)
                        // Ajuste le sélecteur ci-dessous avec l'ID ou la classe de ton bloc en pointillés
                        const container = document.getElementById("category-display-zone") || categoryBtn.closest('.border-dashed');
                        
                        if (container) {
                            // 2. On métamorphose le conteneur : passage en mode "Card Active"
                            // On applique une bordure solide de la couleur de la catégorie
                            container.style.borderColor = selectedCategory.color;
                            container.style.backgroundColor = `${selectedCategory.color}0D`; // 0D = ~5% d'opacité pour le fond
                            
                            // 3. On injecte le nouveau HTML épuré (Plus de gros rond, juste du outline/accent propre)
                            container.innerHTML = `
                                <div class="flex flex-col items-center justify-center min-h-[140px] p-4 text-center animate-fade-in">
                                    <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full border font-semibold text-sm transition-all"
                                        style="border-color: ${selectedCategory.color}; color: ${selectedCategory.color}; background-color: white;">
                                        <span class="w-2.5 h-2.5 rounded-full" style="background-color: ${selectedCategory.color};"></span>
                                        ${selectedCategory.name}
                                    </div>
                                    
                                    <button type="button" 
                                            id="reset-category-btn" 
                                            class="mt-4 text-xs font-medium text-gray-400 hover:text-gray-600 transition-colors underline underline-offset-2">
                                        Changer ou enlever
                                    </button>
                                </div>
                            `;
                        }

                        // Sauvegarde de l'ID sur le bouton pour la soumission du formulaire
                        categoryBtn.setAttribute("data-selected-category-id", selectedCategory.id);
                    }
                    
                    if (criteriaOverlay) criteriaOverlay.classList.remove('hidden');
                })
                .catch(() => {
                    if (criteriaOverlay) criteriaOverlay.classList.remove('hidden');
                });
        });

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





    categoryBtn.addEventListener("click", () => {
    const criteriaOverlay = document.getElementById('filter-modal-overlay');
    if (criteriaOverlay) criteriaOverlay.classList.add('hidden');
    
    openDialog("categorySelection", userCategories)
        .then((selectedCategory) => {
            if (selectedCategory) {
                
                // 1. On cible le conteneur en pointillés (la zone interactive complète)
                // Ajuste le sélecteur ci-dessous avec l'ID ou la classe de ton bloc en pointillés
                const container = document.getElementById("category-display-zone") || categoryBtn.closest('.border-dashed');
                
                if (container) {
                    // 2. On métamorphose le conteneur : passage en mode "Card Active"
                    // On applique une bordure solide de la couleur de la catégorie
                    container.style.borderColor = selectedCategory.color;
                    container.style.backgroundColor = `${selectedCategory.color}0D`; // 0D = ~5% d'opacité pour le fond
                    
                    // 3. On injecte le nouveau HTML épuré (Plus de gros rond, juste du outline/accent propre)
                    container.innerHTML = `
                        <div class="flex flex-col items-center justify-center min-h-[140px] p-4 text-center animate-fade-in">
                            <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full border font-semibold text-sm transition-all"
                                 style="border-color: ${selectedCategory.color}; color: ${selectedCategory.color}; background-color: white;">
                                <span class="w-2.5 h-2.5 rounded-full" style="background-color: ${selectedCategory.color};"></span>
                                ${selectedCategory.name}
                            </div>
                            
                            <button type="button" 
                                    id="reset-category-btn" 
                                    class="mt-4 text-xs font-medium text-gray-400 hover:text-gray-600 transition-colors underline underline-offset-2">
                                Changer ou enlever
                            </button>
                        </div>
                    `;
                }

                // Sauvegarde de l'ID sur le bouton pour la soumission du formulaire
                categoryBtn.setAttribute("data-selected-category-id", selectedCategory.id);
            }
            
            if (criteriaOverlay) criteriaOverlay.classList.remove('hidden');
        })
        .catch(() => {
            if (criteriaOverlay) criteriaOverlay.classList.remove('hidden');
        });
});




