import bcrypt from "bcrypt";
import { Role, Account, User } from "../models/index.js";

export async function seedAdmin() {

    console.log("🌱 Création du compte administrateur...");

    const adminRole = await Role.findOne({
        where: {
            name: "admin"
        }
    });

    if (!adminRole) {
        throw new Error("Le rôle admin est introuvable.");
    }

    const password = await bcrypt.hash(
        "admin_password_123",
        10
    );

    const [account] = await Account.findOrCreate({

        where: {
            email: "admin@taskly.com"
        },

        defaults: {
            password_hash: password,
            role_id: adminRole.id,
            is_active: true
        }

    });

    await User.findOrCreate({

        where: {
            account_id: account.id
        },

        defaults: {
            firstname: "Admin",
            lastname: "Taskly"
        }

    });

    console.log("✅ Administrateur créé.");
}