/* ============================================================
   IMPORTATIONS
   ============================================================ */
   import { openDialog, httpDialogConfigs } from "../dialogRouter.js";
   import { API_URL } from "../config/api";

/* ============================================================
   VARIABLES GLOBALES (ENDPOINTS)
   ============================================================ */
const loginUrl = `${API_URL}/auth/login`; 
const signUpUrl = `${API_URL}/auth/signup`;

/* ============================================================
   FONCTIONS 
   ============================================================ */
async function tryLogin(email, password){
    console.log("La function TryLogin")

    try{
        const response = await fetch(loginUrl, {
            method: "POST", 
            headers: {'Content-Type': 'application/json'}, 
            credentials: 'include',
            body: JSON.stringify({email, password })
        });

        // 1. On extrait le JSON et le statut, QUEL QUE SOIT le résultat (200, 401, 500)
        const data = await response.json();
        const status = response.status;

        // 2. On renvoie directement l'objet. Ton switch dans initLoginEvents s'occupera du reste.
        return { data: data, status: status };

    } catch(error){
        // Ce bloc catch ne s'exécutera PLUS pour les codes 401 ou 500.
        // Il ne servira que pour les pannes réseau réelles (ex: serveur éteint).
        
        console.error("Erreur Réseau [tryLogin]: ", error.message);

        // En cas de crash réseau ("Failed to fetch"), on simule un statut 500 ou une clé spécifique
        return { 
            data: { message: "Impossible de joindre le serveur. Vérifiez votre connexion." }, 
            status: 500 
        };
    }

    console.log("Exit - La function TryLogin") // Cette ligne est juste un repère pour savoir la fonction a  été executé complètement elle sera effacée ensuite 
}

function checkPasswordRules(password){
    return{
        'rule-uppercase': /[A-Z]/.test(password), 
        'rule-lowercase': /[a-z]/.test(password),
        'rule-number': /\d/.test(password),
        'rule-special': /[!@#$%]/.test(password),
        'rule-length': password.length >= 8 && password.length <= 32
    }
}

function initPasswordToggle(inputId, buttonId) {
    const inputField = document.getElementById(inputId);
    const toggleBtn = document.getElementById(buttonId);

    if (!inputField || !toggleBtn) return;

    toggleBtn.addEventListener("click", () => {
        // 1. On lit l'état actuel (comme une checkbox : true ou false)
        // Si l'attribut n'existe pas encore, il vaudra false par défaut
        const isVisible = toggleBtn.getAttribute("aria-pressed") === "true";

        // 2. On inverse l'état (le toggle)
        const newVisibleState = !isVisible;

        // 3. On applique les changements basés sur cet état unique
        inputField.type = newVisibleState ? "text" : "password";
        toggleBtn.setAttribute("aria-pressed", newVisibleState);

        // 4. La couleur change selon l'état de notre "checkbox virtuelle"
        toggleBtn.classList.toggle("text-success", newVisibleState);
        toggleBtn.classList.toggle("text-gray-400", !newVisibleState);
    });
}

/* ============================================================
   FONCTIONS DE VALIDATION ET RENDU UI (INTERNE)
   ============================================================ */

// 1. Gère l'allumage des règles (puces vertes)
function updatePasswordRulesUI(passwordState) {
    Object.entries(passwordState).forEach(([key, value]) => {
        const ruleMarker = document.getElementById(key);
        if (ruleMarker) {
            ruleMarker.classList.toggle("rule-success", value);
        }
    });
}

// 2. Gère le calcul et l'affichage de la barre de progression
function updateProgressBarUI(passwordState) {
    const strengthBar = document.getElementById("password-strength-bar");
    if (!strengthBar) return;

    const statesValues = Object.values(passwordState);
    const validatedRulesCount = statesValues.filter(v => v === true).length;
    const progressPercentage = validatedRulesCount * 20;

    strengthBar.value = progressPercentage;

    let colorClass = "progress-error"; // 0% à 20%
    if (progressPercentage >= 80) {
        colorClass = "progress-success"; // 80% à 100%
    } else if (progressPercentage >= 40) {
        colorClass = "progress-warning"; // 40% à 60%
    }

    strengthBar.className = `progress w-full h-2 rounded-full transition-all duration-300 ${colorClass}`;
}

// 3. Gère la correspondance des mots de passe
function validatePasswordMatch(passwordField, confirmPasswordField, ruleMatchElement) {
    const currentPassword = passwordField.value;
    const confirmPassword = confirmPasswordField.value;

    // Validation : pas vide ET identique
    const isMatching = confirmPassword.length > 0 && currentPassword === confirmPassword;

    ruleMatchElement.classList.toggle("rule-success", isMatching);
}

async function TrySignUp(lastname, firstname, email, password){
    console.log("Function TrySignUp ")

    // Vérification des données (Cette ligne sera ensuite supprimée)
    console.log(`${lastname} | ${firstname} | ${email} | ${password} | `)

    try{
        const response = await fetch(signUpUrl, {
            method: "POST", 
            headers: {"Content-Type": 'application/json'}, 
            credentials: 'include', 
            body: JSON.stringify({lastname, firstname, email, password})
        })

        const data = await response.json()
        const status = response.status

        return {data: data, status: status}
    }
    catch(error){
        console.log("Erreur reseau [Failed TrySignUp] : ", error.message)

        return {
            data : {message : "Impossible de joindre le serveur"},
            status : 500
        }
    }

    console.log("=== Exit Function TrySignUp === ")

}

/* ============================================================
   MOTEUR DE RENDU (UI VIEW)
   ============================================================ */
export function renderLogin() {
  return `
    <div class="w-full h-full flex items-center justify-center bg-gray-50/50">
        <div class="auth-viewport-container">
            <div class="auth-card">
                
                <div id="login-zone" class="animate-fadeIn">
                    <div class="w-full h-max flex flex-col items-center">
                        <span class="auth-title">Taskly</span>
                        <p class="auth-subtitle">Connectez-vous pour reprendre là où vous vous étiez arrêté.</p>
                    </div>
                    <form id="auth-form" class="auth-form">
                        <input id="email-field" name="email" type="email" required class="auth-input" placeholder="Adresse Email" />
                        
                        <div class="relative w-full">
                            <input id="password-field" name="password" type="password" required class="auth-input pr-10" placeholder="Mot de passe" />
                            <button type="button" id="toggle-login-password" class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
                            </button>
                        </div>
                        
                        <button type="submit" id="main-btn" class="auth-submit-btn">Se connecter</button>
                        <p class="auth-switch-zone">
                            <span>Je n'ai pas de compte ?</span>
                            <button type="button" id="toggle-to-signup">S'inscrire</button>
                        </p>
                    </form>
                </div>

                <div id="signup-zone" class="hidden animate-fadeIn">
                    <div class="w-full h-max flex flex-col items-center">
                        <span class="auth-title">Taskly</span>
                        <p class="auth-subtitle font-bold text-gray-700">Créer un compte maintenant</p>
                    </div>
                    <form id="signup-auth-form" class="auth-form">
                        <div class="auth-input-group">
                            <input id="signup-lastname" name="lastname" type="text" required class="auth-input" placeholder="Nom" />
                            <input id="signup-firstname" name="firstname" type="text" required class="auth-input" placeholder="Prénom" />
                        </div>
                        
                        <input id="signup-email" name="email" type="email" required class="auth-input" placeholder="Adresse Email" />
                        
                        <div class="auth-input-group">
                            <div class="relative w-full">
                                <input id="signup-password" name="password" type="password" required maxlength="32" class="auth-input pr-10" placeholder="Mot de passe" />
                                <button type="button" id="toggle-signup-password" class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
                                </button>
                            </div>
                            <div class="relative w-full">
                                <input id="signup-password-confirm" name="passwordConfirm" type="password" required class="auth-input pr-10" placeholder="Confirmer le mot de passe" />
                                <button type="button" id="toggle-signup-confirm" class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
                                </button>
                            </div>
                        </div>

                        <div id="password-security-group" class="bg-gray-50 p-4 rounded-xl ring-1 ring-gray-100 flex flex-col gap-y-3">
                        <div class="flex flex-col gap-y-1">
                            <div class="flex justify-between items-center px-1">
                                <span class="text-xs text-gray-500 font-medium">Sécurité du mot de passe :</span>
                            </div>
                            <progress id="password-strength-bar" class="progress progress-neutral w-full h-2 rounded-full transition-all duration-300" value="0" max="100"></progress>
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-500 font-medium">
                            <div id="rule-length" class="flex items-center gap-x-2">
                                <span class="bullet-status h-2 w-2 rounded-full bg-gray-300 transition-colors"></span>
                                Au moins 8 caractères
                            </div>
                            <div id="rule-uppercase" class="flex items-center gap-x-2">
                                <span class="bullet-status h-2 w-2 rounded-full bg-gray-300 transition-colors"></span>
                                Au moins une majuscule
                            </div>
                            <div id="rule-lowercase" class="flex items-center gap-x-2">
                                <span class="bullet-status h-2 w-2 rounded-full bg-gray-300 transition-colors"></span>
                                Au moins une minuscule
                            </div>
                            <div id="rule-number" class="flex items-center gap-x-2">
                                <span class="bullet-status h-2 w-2 rounded-full bg-gray-300 transition-colors"></span>
                                Au moins un chiffre
                            </div>
                            <div id="rule-special" class="flex items-center gap-x-2">
                                <span class="bullet-status h-2 w-2 rounded-full bg-gray-300 transition-colors"></span>
                                Un caractère spécial (@, $, ...)
                            </div>
                            <div id="rule-match" class="flex items-center gap-x-2">
                                <span class="bullet-status h-2 w-2 rounded-full bg-gray-300 transition-colors"></span>
                                Mots de passe identiques
                            </div>
                        </div>
                    </div>
                        
                        <button type="submit" id="signup-main-btn" class="auth-submit-btn">S'inscrire</button>

                        <p class="auth-switch-zone">
                            <span>J'ai déjà un compte ?</span>
                            <button type="button" id="toggle-to-login">Se connecter</button>
                        </p>
                    </form>
                </div>

            </div>
        </div>
    </div>`;
}

/* ============================================================
   CONTRÔLEUR DE LOGIQUE (INTERACTIONS)
   ============================================================ */
export function initLoginEvents(onSuccess) {
    // --- ÉLÉMENTS DU SWITCHER (LES ZONES) ---
    const loginZone = document.getElementById("login-zone");
    const signupZone = document.getElementById("signup-zone");

    // --- ÉLÉMENTS DES BOUTONS DE BASCULEMENT ---
    const btnToSignUp = document.getElementById("toggle-to-signup");
    const btnToLogin = document.getElementById("toggle-to-login");

    // --- ÉLÉMENTS DU FORMULAIRE LOGIN ---
    const authForm = document.getElementById("auth-form");
    const mainBtn = document.getElementById("main-btn");
    const emailField = document.getElementById("email-field");
    const passwordField = document.getElementById("password-field");

    // --- ÉLÉMENTS DU FORMULAIRE SIGNUP ---
    const signupForm = document.getElementById("signup-auth-form");

    // Sécurité au cas où les formulaires ne sont pas encore rendus
    if (!authForm || !signupForm) return;

    // === INITIALISATION DES DIRECTIVES D'AFFICHAGE MOT DE PASSE (LES YEUX) ===
    initPasswordToggle("password-field", "toggle-login-password");
    initPasswordToggle("signup-password", "toggle-signup-password");
    initPasswordToggle("signup-password-confirm", "toggle-signup-confirm");

    // ============================================================
    // 🎛️ LE SWITCHER (GESTION VISUELLE DES ZONES)
    // ============================================================
    
    // Clic sur "S'inscrire" depuis l'écran de Login
    btnToSignUp.addEventListener("click", () => {
        loginZone.classList.add("hidden");       // Masque le Login
        signupZone.classList.remove("hidden");   // Affiche le SignUp
    });

    // Clic sur "Se connecter" depuis l'écran de SignUp
    btnToLogin.addEventListener("click", () => {
        signupZone.classList.add("hidden");      // Masque le SignUp
        loginZone.classList.remove("hidden");    // Affiche le Login
    });

    // ============================================================
    // 🔑 SOUMISSION DU LOGIN (Inchangé, robuste et sécurisé)
    // ============================================================
    authForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        mainBtn.disabled = true;
        mainBtn.innerText = "Chargement ....";

        try {
            const email = emailField.value.trim();
            const password = passwordField.value;

            if (!email || !password) {
                throw new Error("Veuillez remplir tous les champs (Email et Mot de passe)");
            }

            const response = await tryLogin(email, password);
            const status = response.status;
            const serverMessage = response.data?.message || null; 

            let config = {};
            switch(status){
                case 200: config = { ...httpDialogConfigs[200] }; break; 
                case 401: config = { ...httpDialogConfigs[401] }; break;
                case 500: config = { ...httpDialogConfigs[500] }; break;
                default:  config = { ...httpDialogConfigs.default }; break;
            }

            if(serverMessage) config.message = serverMessage;

            await openDialog(config.type, config.title, config.message);

            if (status === 200) onSuccess(); 
        }
        catch (error) {
            const config = { ...httpDialogConfigs.warningDefault, message: error.message };
            await openDialog(config.type, config.title, config.message);
        }
        finally {
            mainBtn.disabled = false;
            mainBtn.innerText = "Se connecter";
        }
    });

    // ============================================================
    // 📝 SOUMISSION DU SIGNUP (Prêt pour tes futures validations)
    // ============================================================

    /**
     * ================================================
     * === REMPLISSAGE DES DONNES POUR L'INCRIPTION ===
     * ================================================
     */

    // --- ÉLÉMENTS DU FORMULAIRE SIGNUP ---
    const signup_lastnameField = document.getElementById("signup-lastname")
    const signup_firstnameField = document.getElementById("signup-firstname")
    const signup_emailField = document.getElementById("signup-email")
    const signup_passwordField = document.getElementById("signup-password")
    const signup_confirmPasswordField = document.getElementById("signup-password-confirm")
    const ruleMatch = document.getElementById("rule-match");
    const signupMainBtn = document.getElementById("signup-main-btn");

    // === ÉCOUTEURS DES CHAMPS DE MOT DE PASSE ===
    signup_passwordField.addEventListener("input", (event) => {
        const currentPassword = event.target.value;
        const passwordState = checkPasswordRules(currentPassword);

        // On dispatch le travail aux fonctions spécialisées
        updatePasswordRulesUI(passwordState);
        updateProgressBarUI(passwordState);
        validatePasswordMatch(signup_passwordField, signup_confirmPasswordField, ruleMatch);
    });

    signup_confirmPasswordField.addEventListener("input", () => {
        // On vérifie la correspondance dès que le deuxième champ change
        validatePasswordMatch(signup_passwordField, signup_confirmPasswordField, ruleMatch);
    });

    signupForm.addEventListener("submit", async (e) => {

        console.log("=== Inscription en cours ====")
        e.preventDefault();

        signupMainBtn.disabled = true;
        signupMainBtn.innerText = "Inscription en cours ....";

        // === RECUPERATION DES VALEURS DES CHAMPS ===
        

        try {
            const lastname = signup_lastnameField.value.trim();
            const firstname = signup_firstnameField.value.trim();
            const email = signup_emailField.value.trim();
            const password = signup_passwordField.value; 
            const passwordConfirm = signup_confirmPasswordField.value;

            // 2. Étape 4 : Validation des champs vides globaux
            if (!lastname || !firstname || !email || !password || !passwordConfirm) {
                throw new Error("Veuillez remplir tous les champs du formulaire.");
            }

            // 3. Étape 4 (suite) : Validation stricte des règles de sécurité
            const passwordState = checkPasswordRules(password);

            // .every(rule => rule === true) vérifie que TOUTES les puces sont vertes
            const isPasswordValid = Object.values(passwordState).every(rule => rule === true);
            
            if (!isPasswordValid) {
                throw new Error("Le mot de passe ne respecte pas toutes les exigences de sécurité.");
            }

            // 4. Étape 4 (suite) : Validation de la correspondance
            if (password !== passwordConfirm) {
                throw new Error("Les mots de passe ne correspondent pas.");
            }

            // Si le code arrive ici, ton mot de passe est 100% VALIDE et BLINDÉ !
            console.log(`Données prêtes pour l'envoi ! Email: ${email}`);

            // Appel de la fonction TrySignUp
            const response = await TrySignUp(lastname, firstname, email, password); 
            const status = response.status; 
            const serverMessage = response.data?.message || null; 

            // 3. Traitement du retour serveur
            let config = {}; 
            switch(status){
                case 201: config = { ...httpDialogConfigs[201] }; break; 
                case 409: config = { ...httpDialogConfigs[409] }; break;
                case 500: config = { ...httpDialogConfigs[500] }; break;
                default:  config = { ...httpDialogConfigs.default }; break;
            }

            // Si le serveur renvoie un message d'erreur plus précis que le message par défaut
            if (serverMessage && status !== 201) config.message = serverMessage; 
            
            await openDialog(config.type, config.title, config.message); 
            
            // == PISTE DE REDIRECTION ==
            // Si le serveur confirme que le compte est créé (Statut 201)
            if (status === 201) {
                signupForm.reset();                  
                signupZone.classList.add("hidden");   
                loginZone.classList.remove("hidden"); 
            }

        } catch(error) {
            const config = { ...httpDialogConfigs.warningDefault, message: error.message };
            await openDialog(config.type, config.title, config.message);
        }

        finally {
            signupMainBtn.disabled = false;
            signupMainBtn.innerText = "S'inscrire";
        }
        
        // Tout ton code de validation d'inscription viendra se loger ici de manière étanche
        console.log("Formulaire d'inscription soumis !");

        
    });
}