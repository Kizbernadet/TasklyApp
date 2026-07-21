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