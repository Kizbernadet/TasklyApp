// ==============================================================================
// Rôle : Regrouper les contrôleurs d'authentification (`login`, `signup`,
//        `logout`) et de réinitialisation de mot de passe (`forgotPassword`,
//        `resetPassword`) pour Taskly.
// Thématique : Authentification JWT par cookie, gestion de compte & sécurité.
// Usage : Importé par `routes/authRoutes.js` pour traiter les requêtes HTTP
//         du module d'authentification.
// ==============================================================================

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';
import {
    Account,
    Role,
    User,
    PasswordResetToken,
    sequelize
} from '../models/index.js';
import crypto from 'node:crypto';

// Durée de validité d'un jeton de réinitialisation en minutes (point
// d'adaptation : ajustable via `.env` avec `RESET_TOKEN_TTL_MINUTES`).
const RESET_TOKEN_TTL_MINUTES = Number(process.env.RESET_TOKEN_TTL_MINUTES) || 15;

// Facteur de coût `bcrypt` pour hacher le nouveau mot de passe lors d'un reset.
const BCRYPT_SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

// Rôle : Calculer le hash SHA-256 hexadécimal (64 caractères) d'un jeton brut
//        afin de ne jamais stocker le jeton en clair en base de données.
// Thématique : Sécurité cryptographique des jetons à usage unique.
// Usage : Utilisé dans `forgotPassword` (création) et `resetPassword`
//         (vérification).
function hashResetToken(rawToken) {
    return crypto.createHash('sha256').update(rawToken).digest('hex');
}

// ==============================================================================
// Rôle : Authentifier un utilisateur par e-mail et mot de passe, émettre un
//        jeton JWT et le stocker dans un cookie `HttpOnly`.
// Thématique : Connexion utilisateur (`POST /login`).
// Usage : Attend `{ email, password }` dans `req.body` ; renvoie un statut
//         `401` si l'identifiant ou le mot de passe est invalide.
// ==============================================================================
export const login = async (req, res) => {
    try {
        // Extrait les identifiants envoyés par le client.
        const { email, password } = req.body;

        // 1. Recherche le compte par e-mail en incluant son `Role` associé
        // afin d'intégrer le nom du rôle dans le payload JWT et la réponse.
        const account = await Account.findOne({
            where: { email },
            include: [Role]
        });

        // Journalisation de diagnostic : utile en développement, à limiter ou
        // adapter en production pour éviter d'exposer des détails de session.
        console.log("ACCOUNT : ", account);

        // 2. Cas d'erreur : compte inexistant.
        // Raison de sécurité : retourne `401` sans révéler de détail interne
        // sur la structure de la base.
        if (!account) {
            return res.status(401).json({
                success: false,
                error: {
                    code: "ACCOUNT_NOT_FOUND",
                    field: "email",
                    message: "Aucun compte ne correspond à cette adresse e-mail."
                }
            });
        }

        // 3. Compare le mot de passe en clair fourni avec le hash stocké
        // (`account.password_hash`) via `bcrypt.compare`.
        const isMatch = await bcrypt.compare(password, account.password_hash);

        // Cas d'erreur : mot de passe incorrect (`401`).
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                error: {
                    code: "INVALID_PASSWORD",
                    field: "password",
                    message: "Le mot de passe fourni est incorrect."
                }
            });
        }

        // 4. Génère le jeton JWT signé contenant l'identifiant du compte et
        // le rôle associé, avec une durée d'expiration configurée via env.
        const token = jwt.sign(
            {
                accountId: account.id,
                role: account.Role.name
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        // 5. Place le JWT dans un cookie :
        // - `httpOnly: true` : réduit le risque d'accès au cookie via un script (XSS).
        // - `secure: true` : exige HTTPS (point d'adaptation : adapter selon
        //   l'environnement local/déploiement).
        // - `sameSite: 'none'` : autorise l'envoi cross-site avec credentials.
        res.cookie('token', token, {
            httpOnly: true,
            secure: true,
            maxAge: 24 * 60 * 60 * 1000,
            sameSite: 'none'
        });

        // Confirme la connexion réussie au client avec les informations utiles.
        res.json({
            message: 'connexion reussie',
            user: { email: account.email, role: account.Role.name }
        });

    } catch (error) {
        // Cas d'erreur technique (ex. erreur SQL ou variable JWT manquante).
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur lors de la connexion' });
    }
};

// ==============================================================================
// Rôle : Créer un nouveau compte (`Account`) et le profil utilisateur (`User`)
//        associé de manière atomique via une transaction Sequelize.
// Thématique : Inscription utilisateur (`POST /signup`).
// Usage : Attend `{ email, password, firstname, lastname }` dans `req.body` ;
//         renvoie `409` si l'e-mail existe déjà ou `201` en cas de création.
// ==============================================================================
export const signup = async (req, res) => {
    // 1. Initialise une transaction pour garantir qu'`Account` et `User` sont
    // créés ensemble ou annulés ensemble en cas d'erreur.
    const t = await sequelize.transaction();

    try {
        const { email, password, firstname, lastname } = req.body;

        // Vérifie l'unicité de l'e-mail avant de lancer la création des lignes.
        const existingAccount = await Account.findOne({ where: { email } });
        if (existingAccount) {
            // Annule la transaction ouverte avant de renvoyer le conflit `409`.
            await t.rollback();
            return res.status(409).json({ message: "Cet email est déjà utilisé." });
        }

        // Hache le mot de passe avec un facteur de coût 10 avant stockage.
        const hashedPassword = await bcrypt.hash(password, 10);

        // Récupère le rôle standard `'user'` (point d'adaptation : vérifier que
        // la ligne `'user'` existe bien en base via les seeds/migrations).
        const userRole = await Role.findOne({ where: { name: 'user' } });

        // 2. Crée l'entrée `Account` à l'intérieur de la transaction `t`.
        const newAccount = await Account.create({
            email,
            password_hash: hashedPassword,
            role_id: userRole.id
        }, { transaction: t });

        // 3. Crée le profil `User` lié à `newAccount.id` dans la même transaction.
        await User.create({
            firstname,
            lastname,
            account_id: newAccount.id
        }, { transaction: t });

        // 4. Valide définitivement toutes les opérations de la transaction.
        await t.commit();

        res.status(201).json({ message: "Utilisateur créé avec succès" });

    } catch (error) {
        // 5. Cas d'erreur : annule (`rollback`) les écritures partielles de la
        // transaction afin de ne pas laisser un compte orphelin en base.
        await t.rollback();

        console.error(error);
        res.status(500).json({ message: "Erreur lors de l'inscription. Rien n'a été enregistré." });
    }
};

// ==============================================================================
// Rôle : Effacer le cookie d'authentification `token` pour clore la session
//        côté client.
// Thématique : Déconnexion utilisateur (`POST /logout`).
// Usage : Les options `httpOnly`, `secure` et `sameSite` doivent correspondre
//         à celles définies lors de `res.cookie('token', ...)` dans `login`.
// ==============================================================================
export const logout = async (req, res) => {
    // Supprime le cookie `token` avec les mêmes attributs que lors du login
    // afin que le navigateur accepte bien l'effacement.
    res.clearCookie('token', {
        httpOnly: true,
        secure: true,
        sameSite: 'none'
    });

    return res.status(200).json({ message: 'Déconnexion réussie' });
};

// ==============================================================================
// Rôle : Traiter une demande de mot de passe oublié en générant un jeton
//        éphémère stocké sous forme de hash SHA-256 si le compte existe, tout
//        en renvoyant une réponse uniforme.
// Thématique : Mot de passe oublié (`POST /forgot-password`).
// Usage : Reçoit `{ email }` dans `req.body` ; crée un enregistrement dans
//         `PasswordResetToken` pour les comptes existants et retourne `200`.
// ==============================================================================
export const forgotPassword = async (req, res) => {
    try {
        // Normalise l'e-mail (`trim` + minuscules) pour éviter les écarts liés
        // à des espaces ou à la casse lors de la recherche en base.
        const rawEmail = req.body?.email;
        const email = typeof rawEmail === 'string'
            ? rawEmail.trim().toLowerCase()
            : '';

        // 1. Valide la présence d'une adresse e-mail avant d'interroger la base.
        if (!email) {
            return res.status(400).json({
                message: "Veuillez fournir une adresse e-mail valide."
            });
        }

        // Réponse neutre utilisée même si l'e-mail n'existe pas en base.
        // Raison de sécurité : empêche l'énumération des comptes existants.
        const neutralResponse = {
            message: "Si un compte correspond à cette adresse e-mail, un jeton de réinitialisation a été généré."
        };

        // Recherche le compte `Account` correspondant à l'e-mail.
        const account = await Account.findOne({ where: { email } });

        // 2. Si le compte existe : génère un jeton brut aléatoire (64 caractères
        // hexadécimaux), calcule son hash SHA-256 pour le stockage en base,
        // définit `expires_at` et enregistre l'entrée dans `PasswordResetToken`.
        if (account) {
            const now = new Date();
            const plainResetToken = crypto.randomBytes(32).toString('hex');
            const tokenHash = hashResetToken(plainResetToken);
            const expiresAt = new Date(
                now.getTime() + RESET_TOKEN_TTL_MINUTES * 60 * 1000
            );

            // Invalide d'éventuels anciens jetons encore actifs pour ce compte
            // afin de limiter la fenêtre d'attaque à un seul jeton en cours.
            await PasswordResetToken.update(
                { used_at: now },
                {
                    where: {
                        account_id: account.id,
                        used_at: null,
                        expires_at: { [Op.gt]: now }
                    }
                }
            );

            // Stocke uniquement `token_hash` (jamais `plainResetToken` en clair).
            await PasswordResetToken.create({
                account_id: account.id,
                token_hash: tokenHash,
                expires_at: expiresAt,
                used_at: null
            });

            // Point d'adaptation : brancher ici l'envoi d'e-mail contenant le
            // lien/jeton `plainResetToken`. En développement uniquement (jamais
            // en production), tu peux logger `plainResetToken` en console ou
            // exposer un champ de test temporaire si besoin.
            if (process.env.NODE_ENV !== 'production') {
                console.log(`[DEV ONLY] Jeton de réinitialisation généré pour ${account.email} : ${plainResetToken}`);
            }
        }

        // 3. Réponse finale neutre (`200`) quel que soit l'état du compte.
        return res.status(200).json(neutralResponse);
    } catch (error) {
        // Cas d'erreur technique côté serveur (`500`).
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur lors de la demande de réinitialisation.' });
    }
};

// ==============================================================================
// Rôle : Valider un jeton de réinitialisation à usage unique, mettre à jour
//        le mot de passe haché du compte et marquer le jeton comme consommé
//        dans une transaction Sequelize.
// Thématique : Réinitialisation effective du mot de passe (`POST /reset-password`).
// Usage : Reçoit `{ token, newPassword }` dans `req.body` ; renvoie `400` si le
//         jeton est invalide/expiré/déjà utilisé ou si `newPassword` est
//         insuffisant, et `200` en cas de succès.
// ==============================================================================
export const resetPassword = async (req, res) => {
    try {
        const rawToken = req.body?.token;
        const newPassword = req.body?.newPassword;
        const token = typeof rawToken === 'string' ? rawToken.trim() : '';

        // 1. Vérifie la présence du jeton et une longueur minimale pour le
        // nouveau mot de passe (point d'adaptation : renforcer la règle de
        // complexité si ton cahier des charges l'exige).
        if (!token || typeof newPassword !== 'string' || newPassword.length < 8) {
            return res.status(400).json({
                message: "Un jeton valide et un nouveau mot de passe (8 caractères minimum) sont requis."
            });
        }

        // 2. Hache le jeton brut reçu avec SHA-256 pour le comparer à
        // `token_hash` stocké en base.
        const tokenHash = hashResetToken(token);
        const now = new Date();

        // 3 à 5. Exécute la vérification, la mise à jour du mot de passe et le
        // marquage `used_at` dans une transaction afin d'éviter qu'un jeton ne
        // soit consommé sans mise à jour du mot de passe (ou inversement).
        const outcome = await sequelize.transaction(async (t) => {
            const resetRecord = await PasswordResetToken.findOne({
                where: {
                    token_hash: tokenHash,
                    used_at: null,
                    expires_at: { [Op.gt]: now }
                },
                transaction: t
            });

            // Cas d'erreur : jeton inconnu, déjà utilisé (`used_at` non null)
            // ou expiré (`expires_at` dépassée).
            if (!resetRecord) {
                return { ok: false };
            }

            const account = await Account.findByPk(resetRecord.account_id, {
                transaction: t
            });

            if (!account) {
                return { ok: false };
            }

            // Hache le nouveau mot de passe avant toute écriture en base.
            const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);

            // Met à jour le mot de passe du compte et marque le jeton comme
            // utilisé (`used_at`) pour garantir l'usage unique.
            await account.update(
                { password_hash: hashedPassword },
                { transaction: t }
            );

            await resetRecord.update(
                { used_at: now },
                { transaction: t }
            );

            return { ok: true };
        });

        // 4. Rejet uniforme (`400`) si le jeton n'est pas valide ou a expiré.
        // Raison de sécurité : ne pas révéler si le jeton était expiré ou
        // déjà consommé.
        if (!outcome.ok) {
            return res.status(400).json({
                message: "Le jeton de réinitialisation est invalide ou a expiré."
            });
        }

        // 6. Réponse finale de succès (`200`).
        return res.status(200).json({
            message: "Le mot de passe a été réinitialisé avec succès."
        });
    } catch (error) {
        // Cas d'erreur technique côté serveur (`500`).
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur lors de la réinitialisation du mot de passe.' });
    }
};