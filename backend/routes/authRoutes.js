// ==============================================================================
// Rôle : Déclarer les routes Express d'authentification (connexion,
//        inscription, déconnexion) et de réinitialisation de mot de passe
//        (`forgot-password`, `reset-password`).
// Thématique : Routage authentification, gestion de session & sécurité des comptes.
// Usage : Monté sur le préfixe d'authentification de l'API (ex. `/api/auth` ou
//         `/auth`) dans le routeur principal / serveur Express.
// ==============================================================================

import express from 'express';
import {
    login,
    signup,
    logout,
    forgotPassword,
    resetPassword
} from '../controllers/authController.js';

// Rôle : Instancier un routeur Express dédié aux opérations d'authentification.
// Thématique : Isolation des routes d'accès et de récupération de compte.
// Usage : Interne à `authRoutes.js`, exporté par défaut à la fin du fichier.
const router = express.Router();

// Rôle : Authentifier un compte existant et ouvrir une session (cookie).
// Thématique : Connexion utilisateur (`POST /login`).
// Usage : Reçoit les identifiants (ex. `email` et `password`) ; en cas de succès,
//         définit le cookie de session et renvoie les informations du compte.
//         En cas d'identifiants invalides, renvoie `401`.
router.post('/login', login);

// Rôle : Créer un nouveau compte utilisateur et initialiser son accès.
// Thématique : Inscription (`POST /signup`).
// Usage : Valide les données d'entrée, vérifie l'unicité de l'e-mail (évite
//         les doublons avec `409`), hache le mot de passe et crée le compte (`201`).
router.post('/signup', signup);

// Rôle : Terminer la session active de l'utilisateur et invalider/effacer
//        le cookie d'authentification.
// Thématique : Déconnexion (`POST /logout`).
// Usage : À appeler avec les identifiants/cookies de session (`credentials: 'include'`)
//         pour fermer proprement la session côté serveur/client.
router.post('/logout', logout);

// Rôle : Initier le processus de réinitialisation de mot de passe pour une
//        adresse e-mail donnée.
// Thématique : Mot de passe oublié (`POST /forgot-password`).
// Usage : Reçoit `{ email }`, génère un jeton à usage unique haché en base si
//         le compte existe, et retourne une réponse neutre pour limiter
//         l'énumération des comptes.
router.post('/forgot-password', forgotPassword);

// Rôle : Valider un jeton de réinitialisation et mettre à jour le mot de passe
//        du compte associé.
// Thématique : Réinitialisation effective du mot de passe (`POST /reset-password`).
// Usage : Reçoit `{ token, newPassword }`, vérifie l'existence, l'expiration et
//         la non-utilisation (`used_at`) du jeton, met à jour le hash du mot de
//         passe et marque le jeton comme consommé.
router.post('/reset-password', resetPassword);

export default router;