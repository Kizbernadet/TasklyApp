// Charge les variables d'environnement depuis le fichier `.env`
require('dotenv').config();

// [À MODIFIER SI TU UTILISES POSTGRESQL LOCAL AVEC PGADMIN]
// Ce bloc est configuré pour Neon. Pour PgAdmin/PostgreSQL en local,
// retire ou désactive `dialectOptions: sslOptions` dans les trois environnements ci-dessous.
// La connexion locale ne doit pas envoyer une exigence SSL à un serveur PostgreSQL
// qui n'a pas été configuré pour accepter SSL.
const sslOptions = {
    ssl: {
        require: true,
        rejectUnauthorized: false
    }
};

module.exports = {
    // Environnement de développement local
    development: {
        url: process.env.DATABASE_URL,
        dialect: 'postgres',
        dialectOptions: sslOptions
    },

    // Environnement de test (utile pour tes tests d'intégration avec Jest)
    test: {
        url: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL,
        dialect: 'postgres',
        logging: false,
        dialectOptions: sslOptions
    },

    // Environnement de production
    production: {
        url: process.env.DATABASE_URL,
        dialect: 'postgres',
        logging: false,
        dialectOptions: sslOptions
    }
};