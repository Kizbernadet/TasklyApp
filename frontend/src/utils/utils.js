/**
 * ==========================================================================
 * UTILS/TASKHELPERS.JS - MAPPER DE DONNÉES (PRIORITÉS & STATUTS)
 * Rôle : Centraliser la conversion des clés techniques en données visuelles.
 * ==========================================================================
 */

/**
 * Convertit une priorité technique en son équivalent textuel et colorimétrique.
 * @param {string} priority - La priorité ('low', 'medium', 'high').
 * @returns {Object} Un objet contenant le libellé, la classe de texte, de bordure et de badge.
 */
export function getPriorityConfig(priority) {
    const configs = {
        low: {
            label: 'Basse',
            textClass: 'text-emerald-600',
            borderClass: 'border-emerald-300 focus:border-emerald-400',
            badgeClass: 'bg-emerald-500 text-white',
            bgClass: 'bg-emerald-50'
        },
        medium: {
            label: 'Moyenne',
            textClass: 'text-amber-600',
            borderClass: 'ring-amber-300 border-amber-300 focus:border-amber-400',
            badgeClass: 'bg-amber-500 text-white',
            bgClass: 'bg-amber-50'
        },
        high: {
            label: 'Haute',
            textClass: 'text-rose-600',
            borderClass: 'border-rose-300 focus:border-rose-400',
            badgeClass: 'bg-rose-500 text-white',
            bgClass: 'bg-rose-50'
        }
    };

    // Retourne la configuration correspondante ou une valeur par défaut (medium)
    return configs[priority?.toLowerCase()] || configs.medium;
}

/**
 * Convertit un statut technique en son équivalent textuel et colorimétrique.
 * @param {string} status - Le statut de la tâche ('todo', 'in_progress', 'done').
 * @returns {Object} Un objet contenant le libellé, l'état de la checkbox et le badge associé.
 */
export function getStatusConfig(status) {
    const configs = {
        pending: {
            label: 'En cours',
            badgeClass: 'bg-blue-100 text-blue-700 border-blue-300',
            isDone: false
        },
        completed: {
            label: 'Terminée',
            badgeClass: 'bg-purple-100 text-purple-700 border-purple-300',
            isDone: true
        }
    };

    // Retourne la configuration correspondante ou une valeur par défaut (todo)
    return configs[status?.toLowerCase()] || configs.todo;
}


/**
 * Formate une date brute (String ISO ou Timestamp) selon le besoin du rendu.
 * @param {string|number} rawDeadline - La date brute de la tâche.
 * @param {boolean} [forInput=false] - Si vrai, retourne le format requis par les inputs HTML (YYYY-MM-DD).
 * @returns {string} La date formatée ou une chaîne par défaut.
 */
export function formatTaskDeadline(rawDeadline, forInput = false) {
    if (!rawDeadline) return forInput ? "" : "Aucune date limite";

    const dateObj = new Date(rawDeadline);
    
    // Si la date est invalide, on sécurise le retour
    if (isNaN(dateObj.getTime())) return forInput ? "" : "Aucune date limite";

    if (forInput) {
        // Retourne le format strict "YYYY-MM-DD" requis par l'input type="date"
        return dateObj.toISOString().split('T')[0];
    }

    // Retourne le format textuel humain pour la vue détails
    return dateObj.toLocaleDateString('fr-FR', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });

    // Format retour 
}

/**
 * Formate une date brute au format strict requis par les calendriers HTML (YYYY-MM-DD).
 * @param {string|number|Date} rawDate - La date à convertir (chaîne, timestamp ou objet Date).
 * @returns {string} La date au format "YYYY-MM-DD" ou une chaîne vide si invalide.
 */
export function formatToInputDate(rawDate) {
    if (!rawDate) return "AUCUNE DATE LIMITE";

    const dateObj = new Date(rawDate);
    
    // Sécurité si la date reçue n'est pas valide
    if (isNaN(dateObj.getTime())) return "AUCUNE DATE LIMITE";

    // Convertit en ISO (ex: "2026-06-16T14:30:00.000Z") et isole la partie date
    return dateObj.toISOString().split('T')[0];
}


/**
 * Récupère les tâches depuis le tableau taskState et les trie par date de création
 * @param {string} data - Argument de récupération des tâches
 * @param {boolean} croissant - true pour du plus ancien au plus récent, false pour l'inverse
 * @returns {Array} - Le tableau trié (ou un tableau vide si aucune donnée)
 */
export function sortTasksByDate(data){
    let croissant = false; 
    try {
        if (!data || !Array.isArray(data)) {
            console.warn("Données invalides ou manquantes pour le tri."); 
            return [];
        }

        return [...data].sort((a, b) => {
            const dateA = new Date(a.created_at);
            const dateB = new Date(b.created_at);
            return croissant ? dateA - dateB : dateB - dateA;
        });

    } catch (error) {
        console.error("Erreur lors du tri :", error);
        return []; 
    }
}



/**
 * Filtre et trie un tableau de tâches selon plusieurs critères en cascade (Multicritère).
 * * @param {Array} data - Le tableau initial contenant les objets de tâches.
 * @param {Array} criteria - Tableau de critères (ex: [{ property: 'priority' }, { property: 'created_at' }]).
 * @param {any} criteriaValue - Valeur spécifique à filtrer (ex: 'high', 'completed'). Mettre null pour ignorer le filtre.
 * @param {boolean} ascending - Ordre de tri par défaut (true = croissant / A-Z, false = décroissant / Z-A).
 * @returns {Array} Un nouveau tableau filtré et trié, ou un tableau vide en cas d'erreur.
 */
export function sortTasksByCriterion(data, criteria = [], criteriaValue = null, ascending = true) {
    try {
        // --- SÉCURITÉ : Vérification des données d'entrée ---
        if (!data || !Array.isArray(data)) {
            console.error("Erreur : Les données fournies ne sont pas un tableau valide.");
            return [];
        }

        // On crée une copie superficielle pour éviter de modifier le tableau d'origine (Immuabilité)
        let dataToProcess = [...data];

        // --- ÉTAPE 1 : LE FILTRAGE ---
        // Si l'utilisateur a fourni une valeur à filtrer et au moins un critère
        if (criteriaValue !== null && criteria.length > 0) {
            // On extrait la première propriété de filtrage demandée
            const filterProperty = typeof criteria[0] === 'string' ? criteria[0] : criteria[0].property;
            
            // On filtre le tableau pour ne garder que les éléments correspondants
            dataToProcess = dataToProcess.filter(item => {
                if (!(filterProperty in item)) return false; // Sécurité si la propriété n'existe pas dans l'objet
                return item[filterProperty] === criteriaValue;
            });

            console.log(`[FILTRE APPLIQUÉ] ${dataToProcess.length} tâche(s) trouvée(s) pour ${filterProperty} = "${criteriaValue}"`);
        }

        // Si après le filtre il n'y a plus aucun critère de tri, on retourne directement le tableau filtré
        if (criteria.length === 0) return dataToProcess;

        // --- CONFIGURATION DES POIDS (Pour les tris non-alphabétiques/non-numériques) ---
        const priorityWeights = { high: 3, medium: 2, low: 1 };
        const statusWeights = { completed: 2, pending: 1 }; 
        const nullWeight = 0; // Valeur par défaut pour les éléments null ou indéfinis (ex: pas de catégorie)

        // --- ÉTAPE 2 : LE TRI EN CASCADE ---
        return dataToProcess.sort((a, b) => {
            
            // On parcourt chaque critère du tableau l'un après l'autre
            for (let criterion of criteria) {
                // Extraction de la propriété et de l'ordre (on utilise l'argument global si pas spécifié dans l'objet)
                const property = typeof criterion === 'string' ? criterion : criterion.property;
                const isAscending = criterion.ascending !== undefined ? criterion.ascending : ascending;
                
                let result = 0;

                // Analyse du critère actuel
                switch (property) {
                    
                    // Cas 1 : Tri par date de création
                    case 'created_at':
                        const cA = new Date(a.created_at);
                        const cB = new Date(b.created_at);
                        result = isAscending ? cA - cB : cB - cA;
                        break;
                        
                    // Cas 2 : Tri par date de mise à jour
                    case 'updated_at':
                        const uA = new Date(a.updated_at);
                        const uB = new Date(b.updated_at);
                        result = isAscending ? uA - uB : uB - uA;
                        break;
                        
                    // Cas 3 : Tri par date limite (deadline)
                    case 'deadline':
                        const dA = new Date(a.deadline);
                        const dB = new Date(b.deadline);
                        result = isAscending ? dA - dB : dB - dA;
                        break;

                    // Cas 4 : Tri par niveau de priorité ('high' > 'medium' > 'low')
                    case 'priority':
                        const pA = priorityWeights[a.priority] || nullWeight; 
                        const pB = priorityWeights[b.priority] || nullWeight; 
                        result = isAscending ? pA - pB : pB - pA;
                        break;
                        
                    // Cas 5 : Tri par statut de la tâche ('completed' > 'pending')
                    case 'status':
                        const sA = statusWeights[a.status] || nullWeight; 
                        const sB = statusWeights[b.status] || nullWeight; 
                        result = isAscending ? sA - sB : sB - sA;
                        break;

                    // Cas 6 : Tri alphabétique sur le titre (gère les accents proprement)
                    case 'title':
                        const comp = a.title.localeCompare(b.title);
                        result = isAscending ? comp : comp * -1; // Inverse le signe si décroissant
                        break;
                        
                    // Cas 7 : Tri numérique par ID de catégorie (gère le cas où category_id est null)
                    case 'category_id':
                        const catA = (a.category_id === null) ? nullWeight : a.category_id;
                        const catB = (b.category_id === null) ? nullWeight : b.category_id;
                        result = isAscending ? catA - catB : catB - catA;
                        break;

                    // Si le critère passé n'est pas géré dans le switch, on passe au suivant
                    default:
                        break;
                }

                // SI LE RÉSULTAT EST DIFFÉRENT DE 0 :
                // Cela signifie que les deux éléments ont pu être départagés sur ce critère.
                // On retourne immédiatement le résultat pour ce tri !
                if (result !== 0) {
                    return result;
                }
                
                // SI LE RÉSULTAT EST ÉGAL À 0 :
                // Les deux tâches sont identiques sur ce critère (ex: même priorité).
                // La boucle 'for' continue donc vers le prochain critère pour les départager.
            }

            // Si tous les critères ont été testés et qu'aucun n'a pu départager (tous à 0), on ne change rien.
            return 0;
        });

    } catch (error) {
        // En cas de crash imprévu (données corrompues...), on log l'erreur et on sécurise l'application
        console.error("Une erreur critique est survenue lors du tri multicritère :", error);
        return [];
    }
}
