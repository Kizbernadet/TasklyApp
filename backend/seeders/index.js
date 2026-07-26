import { sequelize } from "../models/index.js";

import { seedRoles } from "./seedRole.js";
import { seedAdmin } from "./seedAdmin.js";
import { seedCategories } from "./seedCategorie.js";

export async function seedDatabase() {

    try {

        console.log("====================================");
        console.log("🌱 Initialisation de Taskly");
        console.log("====================================");

        await sequelize.authenticate();

        console.log("✅ Connexion PostgreSQL");

        await sequelize.sync();

        console.log("✅ Synchronisation");

        await seedRoles();

        await seedAdmin();

        await seedCategories();

        console.log("");
        console.log("🎉 Base de données initialisée.");

    }
    catch (error) {

        console.error(error);

    }
    finally {

        await sequelize.close();

        process.exit();

    }

}

seedDatabase();