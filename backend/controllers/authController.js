import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Account, Role, User } from '../models/index.js';
import { sequelize } from '../models/index.js'; 
import crypto from 'node:crypto';
// import { PasswordResetToken } from '../models/index.js'; // À adapter selon ton modèle / colonnes de stockage

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Chercher le compte avec son rôle
        const account = await Account.findOne({ 
            where: { email },
            include: [Role] 
        });

        console.log("ACCOUNT : ", account)

        // 2. Si le compte n'existe pas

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

        // 3. Comparer le mot de passe (Clair vs Hash)
        const isMatch = await bcrypt.compare(password, account.password_hash);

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

        // 4. Générer le JWT
        const token = jwt.sign(
            { 
                accountId: account.id, 
                role: account.Role.name 
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        // 5. Envoyer le token dans un Cookie
        res.cookie('token', token, {
            httpOnly: true,     // Empêche le vol par script (XSS)
            secure: true,      // Mettre à 'true' en production (HTTPS uniquement)
            maxAge: 24 * 60 * 60 * 1000, // Durée de vie (ici 24h en millisecondes)
            sameSite: 'none'     // Protection contre les attaques CSRF
        });

        // On renvoie quand même une réponse JSON pour confirmer au client
        res.json({
            message: 'connexion reussie',
            user: { email: account.email, role: account.Role.name }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur lors de la connexion' });
    }
};

export const signup = async (req, res) => {
    // 1. On initialise la transaction
    const t = await sequelize.transaction();

    try {
        const { email, password, firstname, lastname } = req.body;

        const existingAccount = await Account.findOne({ where: { email } });
        if (existingAccount) {
            // Pas besoin de transaction ici, on s'arrête avant
            return res.status(409).json({ message: "Cet email est déjà utilisé." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const userRole = await Role.findOne({ where: { name: 'user' } });

        // 2. On crée le compte EN PASSANT LA TRANSACTION { transaction: t }
        const newAccount = await Account.create({
            email,
            password_hash: hashedPassword,
            role_id: userRole.id
        }, { transaction: t });

        // 3. On crée le profil EN PASSANT AUSSI LA TRANSACTION
        await User.create({
            firstname,
            lastname,
            account_id: newAccount.id
        }, { transaction: t });

        // 4. SI TOUT EST OK : On valide définitivement (Commit)
        await t.commit();

        res.status(201).json({ message: "Utilisateur créé avec succès" });

    } catch (error) {
        // 5. SI UNE ERREUR SURVIENT : On annule tout (Rollback)
        // Même si le compte a été créé à l'étape 2, il sera supprimé de la BDD
        await t.rollback();
        
        console.error(error);
        res.status(500).json({ message: "Erreur lors de l'inscription. Rien n'a été enregistré." });
    }
};

// export const logout = async(req, res) => {

//     // res.clearCookie prend le nom du cookie à supprimer
//     res.clearCookie('token', {
//         httpOnly: true,
//         secure: false, // À mettre à 'true' quand tu seras en HTTPS (production)
//         sameSite: 'lax'
//     });

//     return res.status(200).json({ message: 'Déconnexion réussie' });
// };

export const logout = async (req, res) => {

    // Les options doivent correspondre à celles utilisées lors du res.cookie() au login
    res.clearCookie('token', {
        httpOnly: true,
        secure: true,   // Doit correspondre au login (true en HTTPS ou selon ton env)
        sameSite: 'none' // Doit correspondre au login
    });

    return res.status(200).json({ message: 'Déconnexion réussie' });
};


export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        // 1. Vérifier que `email` est fourni et chercher le compte `Account` correspondant
        const account = await Account.findOne({ where: { email } });

        // 2. Si le compte existe :
        //    - Générer un jeton aléatoire brut (ex: crypto.randomBytes(32).toString('hex'))
        //    - Calculer son hash (ex: sha256) pour ne jamais stocker le jeton brut en base
        //    - Définir une date d'expiration (ex: 15 à 30 minutes)
        //    - Enregistrer le hash + account_id + expires_at en base
        //    - Déclencher l'envoi / le log du lien ou du jeton brut (à compléter selon ton choix)

        // 3. Réponse finale neutre (même si l'email n'existe pas, pour éviter l'énumération) :
        // TODO : compléter le return res.status(200).json(...) final
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur lors de la demande de réinitialisation.' });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        // 1. Vérifier la présence de `token` et `newPassword` (et valider la complexité/longueur si besoin)

        // 2. Hacher le `token` reçu avec le même algorithme que dans `forgotPassword`

        // 3. Rechercher l'enregistrement correspondant en base et vérifier :
        //    - qu'il existe
        //    - qu'il n'a pas déjà été utilisé
        //    - que sa date d'expiration n'est pas dépassée

        // 4. Si invalide / expiré / déjà utilisé :
        // TODO : compléter le return res.status(400).json(...) pour rejeter la demande

        // 5. Hacher `newPassword` avec `bcrypt.hash(newPassword, 10)`, mettre à jour `account.password_hash`
        //    et marquer/supprimer le jeton pour qu'il soit à usage unique

        // 6. Réponse finale de succès :
        // TODO : compléter le return res.status(200).json(...) final
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur lors de la réinitialisation du mot de passe.' });
    }
};